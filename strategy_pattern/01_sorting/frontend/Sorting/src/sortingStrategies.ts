// The strategy interface. Every concrete strategy must match this shape.
// The context (SortingDemo) only ever sees this type — never the concrete objects.
export type SortStrategy = {
  name: string;
  // Pure function: always returns a new array, never mutates the input.
  sort: (arr: readonly number[]) => number[];
};

// O(n²). Compares every adjacent pair and swaps if out of order.
// Repeats until no swaps are needed. Simple but slow for large arrays.
export const bubbleSortStrategy: SortStrategy = {
  name: "Bubble Sort",
  sort: (arr) => {
    const result = [...arr];
    for (let i = 0; i < result.length - 1; i++)
      for (let j = 0; j < result.length - i - 1; j++)
        if (result[j] > result[j + 1])
          [result[j], result[j + 1]] = [result[j + 1], result[j]];
    return result;
  },
};

// O(n²). Builds the sorted portion one element at a time by shifting larger
// elements right until the correct position is found. Fast on nearly-sorted data.
export const insertionSortStrategy: SortStrategy = {
  name: "Insertion Sort",
  sort: (arr) => {
    const result = [...arr];
    for (let i = 1; i < result.length; i++) {
      const key = result[i];
      let j = i - 1;
      while (j >= 0 && result[j] > key) {
        result[j + 1] = result[j];
        j--;
      }
      result[j + 1] = key;
    }
    return result;
  },
};

// O(n log n) average. Picks a pivot, partitions elements around it,
// then recurses on both halves. The pivot ends up in its final sorted position
// after each partition call, so no element is moved more than necessary.
export const quickSortStrategy: SortStrategy = {
  name: "Quick Sort",
  sort: (arr) => {
    const result = [...arr];
    quickSort(result, 0, result.length - 1);
    return result;
  },
};

function quickSort(arr: number[], low: number, high: number): void {
  if (low < high) {
    const pivot = partition(arr, low, high);
    quickSort(arr, low, pivot - 1);
    quickSort(arr, pivot + 1, high);
  }
}

// Lomuto partition scheme: uses arr[high] as pivot.
// Moves everything ≤ pivot to the left of i, then places the pivot at i+1.
function partition(arr: number[], low: number, high: number): number {
  const pivot = arr[high];
  let i = low - 1;
  for (let j = low; j < high; j++) {
    if (arr[j] <= pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  return i + 1;
}

// The "registry" the context imports. Adding a new strategy means adding one
// entry here — nothing else in the codebase needs to change.
export const strategies: SortStrategy[] = [
  bubbleSortStrategy,
  insertionSortStrategy,
  quickSortStrategy,
];
