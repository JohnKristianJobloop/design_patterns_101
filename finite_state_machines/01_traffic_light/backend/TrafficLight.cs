// ============================================================
// Finite State Machine — Steg 01: Trafikklys
// ============================================================
// Konsepter: tilstander, hendelser, overgang (transition)
// ============================================================


// --- Program ---

Console.WriteLine("=== Trafikklys ===\n");

var light = new TrafficLight();

for (int i = 0; i < 6; i++)
{
    Console.Write($"Runde {i + 1}: {light.Describe()}");
    light.Send(new TimerExpired());
}

Console.WriteLine($"\nSlutttilstand: {light.Describe()}");

// --- States ---
// Hvert record er en distinkt tilstand. sealed forhindrer
// at noen utenfor denne filen kan lage nye tilstander.

interface ITrafficLightState { }

sealed record RedState : ITrafficLightState;
sealed record GreenState : ITrafficLightState;
sealed record YellowState : ITrafficLightState;

// --- Events ---

interface ITrafficLightEvent { }

sealed record TimerExpired : ITrafficLightEvent;

// --- State Machine ---

class TrafficLight
{
    public ITrafficLightState CurrentState { get; private set; } = new RedState();

    public void Send(ITrafficLightEvent @event)
    {
        CurrentState = (CurrentState, @event) switch
        {
            (RedState,    TimerExpired) => new GreenState(),
            (GreenState,  TimerExpired) => new YellowState(),
            (YellowState, TimerExpired) => new RedState(),

            // Alle andre kombinasjoner er ugyldige
            _ => throw new InvalidOperationException(
                $"Ugyldig overgang: {CurrentState.GetType().Name} + {@event.GetType().Name}")
        };

        Console.WriteLine($"  --> {CurrentState.GetType().Name}");
    }

    public string Describe() => CurrentState switch
    {
        RedState    => "STOPP — rød",
        GreenState  => "KJØR  — grønn",
        YellowState => "KLAR  — gul",
        _           => "ukjent"
    };
}


