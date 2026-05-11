// ============================================================
// Finite State Machine — Steg 03: Ordrebehandling
// ============================================================
// Konsepter: forretningslogikk, forgreninger, transisjonslogg
// ============================================================

// --- Helpers ---

static void Step(OrderStateMachine machine, IOrderEvent @event)
{
    Console.Write($"  > {machine.Describe()}\n    Sender: {@event.GetType().Name}... ");
    try
    {
        machine.Send(@event);
        Console.WriteLine("OK");
    }
    catch (InvalidOperationException ex)
    {
        Console.WriteLine($"\n    FEIL: {ex.Message}");
    }
}

// --- Program ---

Console.WriteLine("=== Ordrebehandling ===\n");

// Scenario 1: Normal flyt
Console.WriteLine("--- Scenario 1: Vellykket ordre ---");
var order1 = new OrderStateMachine();
Step(order1, new SubmitOrder());
Step(order1, new ConfirmOrder("LAGER-OSLO"));
Step(order1, new ShipOrder("NO-12345678"));
Step(order1, new DeliverOrder());
Console.WriteLine($"  Slutt: {order1.Describe()}");

Console.WriteLine("\nTransisjonslogg:");
foreach (var entry in order1.Log)
    Console.WriteLine($"  {entry}");

// Scenario 2: Kansellering etter bekreftelse
Console.WriteLine("\n--- Scenario 2: Kansellering ---");
var order2 = new OrderStateMachine();
Step(order2, new SubmitOrder());
Step(order2, new ConfirmOrder("LAGER-BERGEN"));
Step(order2, new CancelOrder("Kunden ombestemte seg"));
Console.WriteLine($"  Slutt: {order2.Describe()}");

// Scenario 3: Forsøk på kansellering etter forsendelse
Console.WriteLine("\n--- Scenario 3: For sen kansellering ---");
var order3 = new OrderStateMachine();
Step(order3, new SubmitOrder());
Step(order3, new ConfirmOrder("LAGER-STAVANGER"));
Step(order3, new ShipOrder("NO-99887766"));
Step(order3, new CancelOrder("Angrer"));  // skal feile
Console.WriteLine($"  Slutt: {order3.Describe()}");

// Scenario 4: Refusjon
Console.WriteLine("\n--- Scenario 4: Levering og refusjon ---");
var order4 = new OrderStateMachine();
Step(order4, new SubmitOrder());
Step(order4, new ConfirmOrder("LAGER-TRONDHEIM"));
Step(order4, new ShipOrder("NO-55443322"));
Step(order4, new DeliverOrder());
Step(order4, new RequestRefund());
Console.WriteLine($"  Slutt: {order4.Describe()}");

// --- States ---

interface IOrderState { }

sealed record DraftState : IOrderState;

sealed record PendingState(
    DateTime SubmittedAt
) : IOrderState;

sealed record ConfirmedState(
    DateTime SubmittedAt,
    DateTime ConfirmedAt,
    string WarehouseId
) : IOrderState;

sealed record ShippedState(
    DateTime SubmittedAt,
    DateTime ConfirmedAt,
    DateTime ShippedAt,
    string TrackingNumber
) : IOrderState;

sealed record DeliveredState(
    DateTime SubmittedAt,
    DateTime ConfirmedAt,
    DateTime ShippedAt,
    DateTime DeliveredAt
) : IOrderState;

sealed record CancelledState(
    DateTime CancelledAt,
    string Reason
) : IOrderState;

sealed record RefundedState(
    DateTime DeliveredAt,
    DateTime RefundedAt
) : IOrderState;

// --- Events ---

interface IOrderEvent { }

sealed record SubmitOrder : IOrderEvent;
sealed record ConfirmOrder(string WarehouseId) : IOrderEvent;
sealed record ShipOrder(string TrackingNumber) : IOrderEvent;
sealed record DeliverOrder : IOrderEvent;
sealed record CancelOrder(string Reason) : IOrderEvent;
sealed record RequestRefund : IOrderEvent;

// --- State Machine ---

class OrderStateMachine
{
    public IOrderState CurrentState { get; private set; } = new DraftState();
    private readonly List<string> _log = [];

    public void Send(IOrderEvent @event)
    {
        var previous = CurrentState.GetType().Name;
        CurrentState = Transition(CurrentState, @event);
        _log.Add($"{DateTime.Now:HH:mm:ss} | {previous} --{@event.GetType().Name}--> {CurrentState.GetType().Name}");
    }

    public IReadOnlyList<string> Log => _log.AsReadOnly();

    private static IOrderState Transition(IOrderState state, IOrderEvent @event) =>
        (state, @event) switch
        {
            // Innlevering
            (DraftState, SubmitOrder) =>
                new PendingState(DateTime.Now),

            // Bekreftelse fra lager
            (PendingState s, ConfirmOrder e) =>
                new ConfirmedState(s.SubmittedAt, DateTime.Now, e.WarehouseId),

            // Forsendelse
            (ConfirmedState s, ShipOrder e) =>
                new ShippedState(s.SubmittedAt, s.ConfirmedAt, DateTime.Now, e.TrackingNumber),

            // Levering
            (ShippedState s, DeliverOrder) =>
                new DeliveredState(s.SubmittedAt, s.ConfirmedAt, s.ShippedAt, DateTime.Now),

            // Refusjon (kun mulig etter levering)
            (DeliveredState s, RequestRefund) =>
                new RefundedState(s.DeliveredAt, DateTime.Now),

            // Kansellering: mulig fra Pending og Confirmed, men IKKE fra Shipped
            (PendingState, CancelOrder e) =>
                new CancelledState(DateTime.Now, e.Reason),

            (ConfirmedState, CancelOrder e) =>
                new CancelledState(DateTime.Now, e.Reason),

            // Varen er allerede sendt — kansellering ikke tillatt her
            (ShippedState, CancelOrder) =>
                throw new InvalidOperationException(
                    "Kan ikke kansellere en ordre som allerede er sendt. Kontakt kundeservice."),

            _ => throw new InvalidOperationException(
                $"Ugyldig overgang: {state.GetType().Name} + {@event.GetType().Name}")
        };

    public string Describe() => CurrentState switch
    {
        DraftState      => "📝 Utkast",
        PendingState s  => $"⏳ Venter på bekreftelse (innsendt {s.SubmittedAt:HH:mm:ss})",
        ConfirmedState s => $"✅ Bekreftet av lager '{s.WarehouseId}'",
        ShippedState s  => $"🚚 Sendt — sporing: {s.TrackingNumber}",
        DeliveredState s => $"📦 Levert {s.DeliveredAt:HH:mm:ss}",
        CancelledState s => $"❌ Kansellert: {s.Reason}",
        RefundedState s  => $"💸 Refundert {s.RefundedAt:HH:mm:ss}",
        _               => "ukjent"
    };
}


