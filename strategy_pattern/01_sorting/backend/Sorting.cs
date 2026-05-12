// ============================================================
// Strategy Pattern — Step 01: Sorting
// ============================================================
// Concepts: strategy interface, concrete strategies, context
// ============================================================


// --- Program ---

List<int> data = [ 64, 34, 25, 12, 22, 11, 90 ];

Console.WriteLine("=== Sorting Strategies ===\n");
Console.WriteLine($"Original: {string.Join(", ", data)}\n");

var sorter = new Sorter(new BubbleSortStrategy());

ISortStrategy[] strategies =
[
    new BubbleSortStrategy(),
    new InsertionSortStrategy(),
    new QuickSortStrategy(),
];

foreach (var strategy in strategies)
{
    sorter.SetStrategy(strategy);
    var result = sorter.Sort(new List<int>(data));
    Console.WriteLine($"{strategy.Name,-22} → {string.Join(", ", result)}");
}


// --- Strategy Interface ---
// Defines the contract all concrete strategies must fulfill.

interface ISortStrategy
{
    string Name { get; }
    List<int> Sort(List<int> items);
}


// --- Concrete Strategies ---

sealed class BubbleSortStrategy : ISortStrategy
{
    public string Name => "Bubble Sort";

    public List<int> Sort(List<int> items)
    {
        var result = new List<int>(items);
        for (int i = 0; i < result.Count - 1; i++)
            for (int j = 0; j < result.Count - i - 1; j++)
                if (result[j] > result[j + 1])
                    (result[j], result[j + 1]) = (result[j + 1], result[j]);
        return result;
    }
}

sealed class InsertionSortStrategy : ISortStrategy
{
    public string Name => "Insertion Sort";

    public List<int> Sort(List<int> items)
    {
        var result = new List<int>(items);
        for (int i = 1; i < result.Count; i++)
        {
            int key = result[i];
            int j = i - 1;
            while (j >= 0 && result[j] > key)
            {
                result[j + 1] = result[j];
                j--;
            }
            result[j + 1] = key;
        }
        return result;
    }
}

sealed class QuickSortStrategy : ISortStrategy
{
    public string Name => "Quick Sort";

    public List<int> Sort(List<int> items)
    {
        var result = new List<int>(items);
        QuickSort(result, 0, result.Count - 1);
        return result;
    }

    private static void QuickSort(List<int> arr, int low, int high)
    {
        if (low < high)
        {
            int pivot = Partition(arr, low, high);
            QuickSort(arr, low, pivot - 1);
            QuickSort(arr, pivot + 1, high);
        }
    }

    private static int Partition(List<int> arr, int low, int high)
    {
        int pivot = arr[high];
        int i = low - 1;
        for (int j = low; j < high; j++)
        {
            if (arr[j] <= pivot)
            {
                i++;
                (arr[i], arr[j]) = (arr[j], arr[i]);
            }
        }
        (arr[i + 1], arr[high]) = (arr[high], arr[i + 1]);
        return i + 1;
    }
}


// --- Context ---
// Holds a reference to a strategy and delegates sorting to it.
// Has no sorting logic of its own.

class Sorter(ISortStrategy initialStrategy)
{
    private ISortStrategy _strategy = initialStrategy;

    public void SetStrategy(ISortStrategy strategy) => _strategy = strategy;

    public List<int> Sort(List<int> items) => _strategy.Sort(items);
}
