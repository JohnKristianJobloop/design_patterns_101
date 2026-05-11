// ============================================================
// Finite State Machine — Steg 02: Vareautomat
// ============================================================
// Konsepter: kontekst i tilstander, vakter (guards)
// ============================================================

// --- Program ---

Console.WriteLine("=== Vareautomat ===\n");

var machine = new VendingMachine();

void Step(IVendingMachineEvent @event)
{
    Console.Write($"[{machine.Describe()}]\n  > {@event}: ");
    try
    {
        var msg = machine.Send(@event);
        Console.WriteLine(msg);
    }
    catch (InvalidOperationException ex)
    {
        Console.WriteLine($"FEIL: {ex.Message}");
    }
    Console.WriteLine();
}

// Scenario 1: Vellykket kjøp med vekslepenger
Console.WriteLine("--- Scenario 1: Kjøp med vekslepenger ---");
Step(new InsertMoney(10m));
Step(new InsertMoney(5m));
Step(new SelectProduct("Cola", 12m));
Step(new Collect());

// Scenario 2: Ikke nok penger, så avbryt
Console.WriteLine("--- Scenario 2: Ikke nok penger, avbryt ---");
Step(new InsertMoney(5m));
Step(new SelectProduct("Sjokolade", 15m));
Step(new SelectProduct("Tyggis", 4m));
Step(new Collect());


// --- States ---
// Tilstander kan inneholde data (kontekst) som er relevant
// bare mens systemet befinner seg i den tilstanden.

interface IVendingMachineState { }

sealed record IdleState : IVendingMachineState;

sealed record MoneyInsertedState(decimal Amount) : IVendingMachineState;

sealed record DispensingState(string Product, decimal Change) : IVendingMachineState;

// --- Events ---

interface IVendingMachineEvent { }

sealed record InsertMoney(decimal Amount) : IVendingMachineEvent;
sealed record SelectProduct(string Name, decimal Price) : IVendingMachineEvent;
sealed record Cancel : IVendingMachineEvent;
sealed record Collect : IVendingMachineEvent;

// --- Result ---
// Transition returnerer ny tilstand + en melding til bruker.

record TransitionResult(IVendingMachineState NextState, string Message);

// --- State Machine ---

class VendingMachine
{
    public IVendingMachineState CurrentState { get; private set; } = new IdleState();

    public string Send(IVendingMachineEvent @event)
    {
        var result = Transition(CurrentState, @event);
        CurrentState = result.NextState;
        return result.Message;
    }

    private static TransitionResult Transition(
        IVendingMachineState state,
        IVendingMachineEvent @event) =>

        (state, @event) switch
        {
            // Idle: tar imot penger
            (IdleState, InsertMoney e) =>
                new(new MoneyInsertedState(e.Amount),
                    $"Satt inn {e.Amount:C}. Totalt: {e.Amount:C}"),

            // MoneyInserted: ta imot flere penger
            (MoneyInsertedState s, InsertMoney e) =>
                new(new MoneyInsertedState(s.Amount + e.Amount),
                    $"Satt inn {e.Amount:C}. Totalt: {s.Amount + e.Amount:C}"),

            // MoneyInserted: velg vare — vakt: nok penger
            (MoneyInsertedState s, SelectProduct e) when s.Amount >= e.Price =>
                new(new DispensingState(e.Name, s.Amount - e.Price),
                    $"Leverer {e.Name}. Vekslepenger: {s.Amount - e.Price:C}"),

            // MoneyInserted: velg vare — vakt feilet: ikke nok penger
            (MoneyInsertedState s, SelectProduct e) =>
                new(s,
                    $"Ikke nok penger. Mangler {e.Price - s.Amount:C} for {e.Name}."),

            // MoneyInserted: avbryt og hent penger tilbake
            (MoneyInsertedState s, Cancel) =>
                new(new IdleState(),
                    $"Avbrutt. {s.Amount:C} returnert."),

            // Dispensing: bruker henter vare
            (DispensingState s, Collect) =>
                new(new IdleState(),
                    s.Change > 0
                        ? $"Takk! Husk vekslepenger: {s.Change:C}"
                        : "Takk for kjøpet!"),

            // Ugyldig overgang
            _ => throw new InvalidOperationException(
                $"Ugyldig: {state.GetType().Name} + {@event.GetType().Name}")
        };

    public string Describe() => CurrentState switch
    {
        IdleState            => "Klar — sett inn penger",
        MoneyInsertedState s => $"Penger inn: {s.Amount:C}",
        DispensingState s    => $"Leverer: {s.Product} (vekslepenger: {s.Change:C})",
        _                    => "ukjent"
    };
}

