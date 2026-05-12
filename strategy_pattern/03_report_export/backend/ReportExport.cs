// ============================================================
// Strategy Pattern — Step 03: Report Export
// ============================================================
// Concepts: multiple strategies in one context, composition
//           filter strategy + export strategy = n × m combinations
// ============================================================


// --- Program ---

var salesData = new List<SalesRecord>
{
    new("S001", "Laptop Pro",      "Electronics", 12_999m, new DateOnly(2024, 1, 15)),
    new("S002", "Office Chair",    "Furniture",    3_499m, new DateOnly(2024, 1, 18)),
    new("S003", "Wireless Mouse",  "Electronics",    299m, new DateOnly(2024, 1, 22)),
    new("S004", "Standing Desk",   "Furniture",    6_990m, new DateOnly(2024, 2,  3)),
    new("S005", "USB-C Hub",       "Electronics",    449m, new DateOnly(2024, 2,  7)),
    new("S006", "Monitor 4K",      "Electronics",  8_499m, new DateOnly(2024, 2, 14)),
    new("S007", "Ergonomic Chair", "Furniture",    4_299m, new DateOnly(2024, 2, 19)),
    new("S008", "Webcam HD",       "Electronics",    899m, new DateOnly(2024, 3,  1)),
};

Console.WriteLine("=== Report Export ===\n");

var generator = new ReportGenerator(
    filter:   new AllRecordsFilter(),
    exporter: new CsvExportStrategy()
);

(IFilterStrategy Filter, IExportStrategy Exporter)[] combinations =
[
    (new AllRecordsFilter(),       new CsvExportStrategy()),
    (new TopPerformersFilter(5000m), new JsonExportStrategy()),
    (new CategoryFilter("Electronics"), new MarkdownExportStrategy()),
];

foreach (var (filter, exporter) in combinations)
{
    generator.SetFilter(filter);
    generator.SetExporter(exporter);

    Console.WriteLine($"Filter   : {filter.Name}");
    Console.WriteLine($"Exporter : {exporter.Name}");
    Console.WriteLine(new string('-', 50));
    Console.WriteLine(generator.Generate(salesData));
    Console.WriteLine();
}


// --- Domain ---

record SalesRecord(string Id, string Product, string Category, decimal Amount, DateOnly Date);


// --- Filter Strategy ---

interface IFilterStrategy
{
    string Name { get; }
    IEnumerable<SalesRecord> Filter(IEnumerable<SalesRecord> records);
}

sealed class AllRecordsFilter : IFilterStrategy
{
    public string Name => "All Records";
    public IEnumerable<SalesRecord> Filter(IEnumerable<SalesRecord> records) => records;
}

sealed class TopPerformersFilter(decimal Threshold) : IFilterStrategy
{
    public string Name => $"Top Performers (> {Threshold:C})";
    public IEnumerable<SalesRecord> Filter(IEnumerable<SalesRecord> records) =>
        records.Where(r => r.Amount > Threshold);
}

sealed class CategoryFilter(string Category) : IFilterStrategy
{
    public string Name => $"Category: {Category}";
    public IEnumerable<SalesRecord> Filter(IEnumerable<SalesRecord> records) =>
        records.Where(r => r.Category == Category);
}


// --- Export Strategy ---

interface IExportStrategy
{
    string Name { get; }
    string Export(IEnumerable<SalesRecord> records);
}

sealed class CsvExportStrategy : IExportStrategy
{
    public string Name => "CSV";

    public string Export(IEnumerable<SalesRecord> records)
    {
        var rows = records.Select(r =>
            $"{r.Id},{r.Product},{r.Category},{r.Amount},{r.Date:yyyy-MM-dd}");
        return string.Join("\n",
            ["Id,Product,Category,Amount,Date", ..rows]);
    }
}

sealed class JsonExportStrategy : IExportStrategy
{
    public string Name => "JSON";

    public string Export(IEnumerable<SalesRecord> records)
    {
        var entries = records.Select(r =>
            $"  {{ \"id\": \"{r.Id}\", \"product\": \"{r.Product}\", " +
            $"\"category\": \"{r.Category}\", \"amount\": {r.Amount}, " +
            $"\"date\": \"{r.Date:yyyy-MM-dd}\" }}");
        return $"[\n{string.Join(",\n", entries)}\n]";
    }
}

sealed class MarkdownExportStrategy : IExportStrategy
{
    public string Name => "Markdown Table";

    public string Export(IEnumerable<SalesRecord> records)
    {
        var lines = new List<string>
        {
            "| Id   | Product | Category | Amount | Date |",
            "|------|---------|----------|--------|------|",
        };
        lines.AddRange(records.Select(r =>
            $"| {r.Id} | {r.Product} | {r.Category} | {r.Amount:C} | {r.Date:yyyy-MM-dd} |"));
        return string.Join("\n", lines);
    }
}


// --- Context ---
// Holds both a filter strategy and an export strategy.
// The two dimensions are completely independent of each other.

class ReportGenerator(IFilterStrategy filter, IExportStrategy exporter)
{
    private IFilterStrategy _filter = filter;
    private IExportStrategy _exporter = exporter;

    public void SetFilter(IFilterStrategy filter) => _filter = filter;
    public void SetExporter(IExportStrategy exporter) => _exporter = exporter;

    public string Generate(IEnumerable<SalesRecord> data)
    {
        var filtered = _filter.Filter(data);
        return _exporter.Export(filtered);
    }
}
