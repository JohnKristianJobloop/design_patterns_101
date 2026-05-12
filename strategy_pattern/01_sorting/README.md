# Steg 01 — Sortering

Det enklest mulige eksemplet på strategimønsteret: tre sorteringsalgoritmer som er utbyttbare gjennom et felles grensesnitt.

---

## Struktur

```
«ISortStrategy»
      ^
      |___________________________
      |            |              |
BubbleSortStrategy  InsertionSortStrategy  QuickSortStrategy

[Sorter (kontekst)]
  - _strategy: ISortStrategy
  - SetStrategy(strategy)
  - Sort(items) → delegerer til _strategy
```

---

## Strategier

| Strategi | Tidskompleksitet | Beskrivelse |
|----------|-----------------|-------------|
| `BubbleSortStrategy` | O(n²) | Sammenligner nabopar og bytter. Enkel å forstå. |
| `InsertionSortStrategy` | O(n²) | Setter hvert element på riktig plass etter hvert. Effektiv for nesten-sorterte lister. |
| `QuickSortStrategy` | O(n log n) | Rekursiv deling rundt en pivot. Rask i praksis. |

---

## Hva du lærer her

- Hvordan man definerer et strategi-grensesnitt (`ISortStrategy` / `SortStrategy`)
- Hvordan konkrete strategier implementerer grensesnittet uten å vite noe om konteksten
- Hvordan konteksten (`Sorter`) delegerer arbeidet og kan bytte strategi ved kjøretid
- Hvordan dette eliminerer behovet for if/else per algoritme

---

## Nøkkelpunkt

Legg merke til at `Sorter` ikke inneholder *noe* sorteringslogikk — den bare kaller `_strategy.Sort(items)`. Å legge til en fjerde algoritme (f.eks. `MergeSortStrategy`) krever **null endringer** i `Sorter`.

I stedet for:
```csharp
// if (mode == "bubble") { BubbleSort(...); }
// else if (mode == "quick") { QuickSort(...); }
```

Skriver vi:
```csharp
sorter.SetStrategy(new QuickSortStrategy());
var result = sorter.Sort(data);
```

---

## Kjøre eksemplene

### Backend (C#)
```bash
dotnet script backend/Sorting.cs
# eller: dotnet run (legg filen i et konsollprosjekt)
```

### Frontend (React/TypeScript)
```bash
cd frontend/Sorting
npm install
npm run dev
```
