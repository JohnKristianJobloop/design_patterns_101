// ============================================================
// Strategy Pattern — Step 02: Payment Processing
// ============================================================
// Concepts: strategy with parameters, runtime strategy selection,
//           context with domain data
// ============================================================


// --- Program ---

var order = new Order(
    Items:
    [
        new OrderItem("Laptop Pro", Quantity: 1, UnitPrice: 12_999.00m),
        new OrderItem("Wireless Mouse", Quantity: 2, UnitPrice: 299.00m),
        new OrderItem("USB-C Hub", Quantity: 1, UnitPrice: 449.00m),
    ],
    Customer: new Customer("Alice", "alice@example.com")
);

Console.WriteLine("=== Payment Processing ===\n");
Console.WriteLine($"Customer : {order.Customer.Name} ({order.Customer.Email})");
Console.WriteLine($"Order    : {order.Items.Count} items");
Console.WriteLine($"Total    : {order.Total:C}\n");

IPaymentStrategy[] strategies =
[
    new CreditCardStrategy("4111 1111 1111 1111", ExpiryDate: "12/27", Cvv: "123"),
    new PayPalStrategy("alice@example.com"),
    new BankTransferStrategy("NO12 3456 7890 1234", BankName: "Sparebanken Vest"),
];

var checkout = new Checkout(strategies[0]);

foreach (var strategy in strategies)
{
    checkout.SetStrategy(strategy);
    var result = checkout.Pay(order);

    Console.WriteLine($"[{strategy.Name}]");
    Console.WriteLine($"  Status         : {result.Status}");
    Console.WriteLine($"  Message        : {result.Message}");
    Console.WriteLine($"  Transaction ID : {result.TransactionId}");
    Console.WriteLine();
}


// --- Domain ---

record OrderItem(string Name, int Quantity, decimal UnitPrice)
{
    public decimal Subtotal => Quantity * UnitPrice;
}

record Order(IReadOnlyList<OrderItem> Items, Customer Customer)
{
    public decimal Total => Items.Sum(i => i.Subtotal);
}

record Customer(string Name, string Email);


// --- Result ---

record PaymentResult(string Status, string Message, string TransactionId);


// --- Strategy Interface ---

interface IPaymentStrategy
{
    string Name { get; }
    PaymentResult Process(decimal amount, Customer customer);
}


// --- Concrete Strategies ---
// Each strategy owns its own credentials/configuration.
// The context (Checkout) never sees these details.

sealed class CreditCardStrategy(string CardNumber, string ExpiryDate, string Cvv) : IPaymentStrategy
{
    public string Name => "Credit Card";

    public PaymentResult Process(decimal amount, Customer customer)
    {
        var masked = $"**** **** **** {CardNumber[^4..]}";
        _ = Cvv; // used only during real authorization handshake
        return new(
            Status: "Approved",
            Message: $"Charged {amount:C} to {masked} (exp. {ExpiryDate})",
            TransactionId: Ids.New("CC")
        );
    }
}

sealed class PayPalStrategy(string Email) : IPaymentStrategy
{
    public string Name => "PayPal";

    public PaymentResult Process(decimal amount, Customer customer)
    {
        return new(
            Status: "Completed",
            Message: $"PayPal payment of {amount:C} from {Email}",
            TransactionId: Ids.New("PP")
        );
    }
}

sealed class BankTransferStrategy(string AccountNumber, string BankName) : IPaymentStrategy
{
    public string Name => "Bank Transfer";

    public PaymentResult Process(decimal amount, Customer customer)
    {
        return new(
            Status: "Pending",
            Message: $"Transfer of {amount:C} to {AccountNumber} at {BankName}. Allow 1–3 business days.",
            TransactionId: Ids.New("BT")
        );
    }
}


// --- Context ---
// Delegates payment entirely to the current strategy.
// Knows nothing about cards, PayPal accounts, or bank details.

class Checkout(IPaymentStrategy initialStrategy)
{
    private IPaymentStrategy _strategy = initialStrategy;

    public void SetStrategy(IPaymentStrategy strategy) => _strategy = strategy;

    public PaymentResult Pay(Order order) =>
        _strategy.Process(order.Total, order.Customer);
}


// --- Helpers ---

static class Ids
{
    public static string New(string prefix) =>
        $"{prefix}-{Guid.NewGuid().ToString("N")[..8].ToUpper()}";
}
