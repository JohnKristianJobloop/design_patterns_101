// ============================================================
// Finite State Machine — Steg 04: Autentisering
// ============================================================
// Konsepter: asynkrone tilstander, feilhåndtering, sesjonsstyring
// ============================================================

// --- Simulation ---

static void Step(AuthStateMachine machine, IAuthEvent @event, string? comment = null)
{
    var commentText = comment != null ? $" ({comment})" : "";
    Console.WriteLine($"  [{machine.Describe()}]");
    Console.Write($"  --> {@event.GetType().Name}{commentText}: ");
    try
    {
        machine.Send(@event);
        Console.WriteLine(machine.Describe());
    }
    catch (InvalidOperationException ex)
    {
        Console.WriteLine($"FEIL: {ex.Message}");
    }
    Console.WriteLine();
}

var validUser = new User("ola.nordmann", "ola@example.com", ["admin", "user"]);

// --- Program ---

Console.WriteLine("=== Autentiseringsflyt ===\n");

// Scenario 1: Normal innlogging og utlogging
Console.WriteLine("--- Scenario 1: Vellykket innlogging ---");
var auth1 = new AuthStateMachine();
Step(auth1, new Login("ola.nordmann", "passord123"));
Step(auth1, new LoginSuccess(validUser));
Step(auth1, new Logout());

// Scenario 2: Feil passord, deretter riktig
Console.WriteLine("--- Scenario 2: Feil, så riktig passord ---");
var auth2 = new AuthStateMachine();
Step(auth2, new Login("ola.nordmann", "feil"));
Step(auth2, new LoginFailure("Ugyldig passord"));
Step(auth2, new Login("ola.nordmann", "riktig"));
Step(auth2, new LoginSuccess(validUser));

// Scenario 3: Konto sperres etter 3 forsøk
Console.WriteLine("--- Scenario 3: Kontosperring ---");
var auth3 = new AuthStateMachine();
Step(auth3, new Login("hacker", "prøv1"));
Step(auth3, new LoginFailure("Ugyldig passord"), "forsøk 1");
Step(auth3, new Login("hacker", "prøv2"));
Step(auth3, new LoginFailure("Ugyldig passord"), "forsøk 2");
Step(auth3, new Login("hacker", "prøv3"));
Step(auth3, new LoginFailure("Ugyldig passord"), "forsøk 3 — sperres");

// Scenario 4: Sesjonsutløp
Console.WriteLine("--- Scenario 4: Sesjonsutløp ---");
var auth4 = new AuthStateMachine();
Step(auth4, new Login("ola.nordmann", "passord"));
Step(auth4, new LoginSuccess(validUser));
Step(auth4, new SessionTimeout());
Step(auth4, new Login("ola.nordmann", "passord"), "logger inn igjen");
Step(auth4, new LoginSuccess(validUser));

// Scenario 5: Passordtilbakestilling
Console.WriteLine("--- Scenario 5: Glemt passord ---");
var auth5 = new AuthStateMachine();
Step(auth5, new InitiatePasswordReset("ola@example.com"));
Step(auth5, new PasswordResetComplete());


// --- Domain types ---

record User(string Username, string Email, string[] Roles);

// --- States ---

interface IAuthState { }

sealed record LoggedOutState : IAuthState;

// Authentisering pågår — UI skal vise spinner, ikke tillate ny innlogging
sealed record AuthenticatingState(string Username) : IAuthState;

// Innlogget med sesjonsinformasjon
sealed record LoggedInState(
    User User,
    DateTime ExpiresAt
) : IAuthState
{
    public bool IsExpired => DateTime.Now > ExpiresAt;
}

// Feil ved innlogging — holder antall forsøk for rate-limiting
sealed record LoginErrorState(
    string Error,
    int Attempts,
    string Username
) : IAuthState
{
    public bool IsLocked => Attempts >= 3;
}

// Sesjonen utløp mens bruker var aktiv
sealed record SessionExpiredState(string Username) : IAuthState;

// Passordtilbakestilling pågår
sealed record PasswordResetState(string Email, string Token) : IAuthState;

// Kontoen er sperret etter for mange forsøk
sealed record AccountLockedState(string Username, DateTime LockedUntil) : IAuthState;

// --- Events ---

interface IAuthEvent { }

sealed record Login(string Username, string Password) : IAuthEvent;
sealed record LoginSuccess(User User) : IAuthEvent;
sealed record LoginFailure(string Error) : IAuthEvent;
sealed record Logout : IAuthEvent;
sealed record SessionTimeout : IAuthEvent;
sealed record InitiatePasswordReset(string Email) : IAuthEvent;
sealed record PasswordResetConfirmed(string Token) : IAuthEvent;
sealed record PasswordResetComplete : IAuthEvent;

// --- State Machine ---

class AuthStateMachine
{
    public IAuthState CurrentState { get; private set; } = new LoggedOutState();

    public void Send(IAuthEvent @event)
    {
        CurrentState = Transition(CurrentState, @event);
    }

    private static IAuthState Transition(IAuthState state, IAuthEvent @event) =>
        (state, @event) switch
        {
            // Starte innlogging
            (LoggedOutState, Login e) =>
                new AuthenticatingState(e.Username),

            // Tillat nytt forsøk fra feil-tilstand (med ikke-sperret konto)
            (LoginErrorState s, Login e) when !s.IsLocked =>
                new AuthenticatingState(e.Username),

            // Innlogging vellykket
            (AuthenticatingState, LoginSuccess e) =>
                new LoggedInState(e.User, DateTime.Now.AddHours(8)),

            // Innlogging feilet — tel opp forsøk
            (AuthenticatingState s, LoginFailure e) =>
                new LoginErrorState(e.Error, 1, s.Username),

            // Feil igjen — øk teller
            (LoginErrorState s, LoginFailure e) when s.Attempts + 1 < 3 =>
                new LoginErrorState(e.Error, s.Attempts + 1, s.Username),

            // For mange forsøk — sperr konto
            (LoginErrorState s, LoginFailure) =>
                new AccountLockedState(s.Username, DateTime.Now.AddMinutes(15)),

            // Utlogging
            (LoggedInState, Logout) =>
                new LoggedOutState(),

            // Sesjonstid utløpt
            (LoggedInState s, SessionTimeout) =>
                new SessionExpiredState(s.User.Username),

            // Bruker vil logge inn igjen etter sesjonsutløp
            (SessionExpiredState, Login e) =>
                new AuthenticatingState(e.Username),

            // Start passordtilbakestilling
            (LoggedOutState, InitiatePasswordReset e) =>
                new PasswordResetState(e.Email, Guid.NewGuid().ToString()[..8]),

            (LoginErrorState, InitiatePasswordReset e) =>
                new PasswordResetState(e.Email, Guid.NewGuid().ToString()[..8]),

            // Tilbakestilling fullført
            (PasswordResetState, PasswordResetComplete) =>
                new LoggedOutState(),

            // Forsøk på å logge inn mens autentisering pågår — ignorer
            (AuthenticatingState, Login) =>
                state,

            _ => throw new InvalidOperationException(
                $"Ugyldig overgang: {state.GetType().Name} + {@event.GetType().Name}")
        };

    public string Describe() => CurrentState switch
    {
        LoggedOutState       => "🔓 Ikke innlogget",
        AuthenticatingState s => $"⏳ Autentiserer '{s.Username}'...",
        LoggedInState s      => $"✅ Innlogget som {s.User.Username} [{string.Join(", ", s.User.Roles)}] (utløper {s.ExpiresAt:HH:mm})",
        LoginErrorState s    => $"❌ Feil ({s.Attempts}/3 forsøk): {s.Error}",
        SessionExpiredState s => $"⏰ Sesjonen til '{s.Username}' utløpt",
        PasswordResetState s => $"📧 Tilbakestillingslenke sendt til {s.Email} (token: {s.Token})",
        AccountLockedState s => $"🔒 Kontoen '{s.Username}' er sperret til {s.LockedUntil:HH:mm}",
        _                    => "ukjent"
    };
}

