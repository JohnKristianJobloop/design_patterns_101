# Strategimønsteret (Strategy Pattern)

Strategimønsteret er ett av de mest praktiske designmønstrene fra «Gang of Four»-boken. Det lar deg definere en familie av algoritmer, kapsle inn hver enkelt, og gjøre dem utbyttbare, uten at koden som *bruker* algoritmen trenger å vite noe om *hvilken* algoritme som kjører.

---

## Hva er strategimønsteret?

Et objekt (konteksten) har en oppgave å løse, men *hvordan* oppgaven løses kan variere. I stedet for å hardkode én løsning eller bruke en stor if/switch-blokk, delegerer konteksten arbeidet til et strategi-objekt.

```
[Kontekst] ---bruker---> [«IStrategy»]
                               ^
              _________________|__________________
             |                 |                  |
   [StrategyA]          [StrategyB]         [StrategyC]
```

Konteksten vet bare at strategien implementerer grensesnittet. Hvilken konkret strategi som kjøres bestemmes av kalleren — gjerne basert på brukerinput eller konfigurasjon.

### Et hverdagslig eksempel

Tenk på GPS-navigasjon:

```
[Rute fra A til B]
    |
    |-- BilstrategyI   → korteste tid, motorvei
    |-- SykkelStrategi → sykkelvennlige veier, ingen motorvei
    |-- GåStrategi     → gangstier, parker
```

Destinasjonen (konteksten) er den samme. Det som varierer er *algoritmen* for å nå den.

---

## Grunnleggende begreper

| Begrep | Norsk | Forklaring |
|--------|-------|------------|
| **Strategy** | Strategi | Grensesnittet alle konkrete strategier implementerer |
| **Concrete Strategy** | Konkret strategi | En spesifikk implementasjon av algoritmen |
| **Context** | Kontekst | Klassen som holder og bruker en strategi |
| **Client** | Klient | Koden som velger hvilken strategi konteksten skal bruke |

---

## Hvorfor bruke strategimønsteret?

### Fordeler

**Åpen/lukket-prinsippet** — Du kan legge til nye strategier uten å endre eksisterende kode. Konteksten trenger ikke røres.

**Fjerner if-jungelen** — Store `if/else`- eller `switch`-blokker basert på «type» er et tegn på at strategimønsteret passer bedre.

**Testbarhet** — Hver strategi kan testes isolert, uavhengig av konteksten.

**Utbyttbar atferd ved kjøretid** — Strategien kan byttes mens applikasjonen kjører, basert på brukerinput eller konfigurasjon.

### Ulemper

**Ekstra klasser/typer** — For hvert strategivalg trengs en ny klasse/funksjon. Kan bli mye boilerplate for enkle tilfeller.

**Klienten må kjenne til strategiene** — Noen klienter må vite hvilke strategier som finnes for å velge riktig.

---

## Når bør du bruke det?

- Sorteringsalgoritmer, komprimeringsalgoritmer, krypteringsmetoder
- Betalingsmetoder i en kasse
- Eksportformater (CSV, JSON, PDF, Excel)
- Valideringsregler som varierer per kontekst
- Prisstrategi (ordinær, premium, rabatt, sesong)
- Autentiseringsmetoder (passord, SSO, MFA)

---

## Mønsteret i kode

### C# — Grensesnitt + sealed-klasser

I C# definerer vi et grensesnitt for strategien og bruker `sealed class` (eller `sealed record`) for konkrete implementasjoner. Konteksten holder en referanse til grensesnittet.

```csharp
interface ISortStrategy
{
    List<int> Sort(List<int> items);
}

sealed class BubbleSortStrategy : ISortStrategy
{
    public List<int> Sort(List<int> items) { /* ... */ }
}

sealed class QuickSortStrategy : ISortStrategy
{
    public List<int> Sort(List<int> items) { /* ... */ }
}

class Sorter(ISortStrategy strategy)
{
    private ISortStrategy _strategy = strategy;

    public void SetStrategy(ISortStrategy strategy) => _strategy = strategy;
    public List<int> Sort(List<int> items) => _strategy.Sort(items);
}

// Klient velger strategi:
var sorter = new Sorter(new QuickSortStrategy());
var result = sorter.Sort(data);

sorter.SetStrategy(new BubbleSortStrategy()); // bytt ved kjøretid
```

### TypeScript/React — Strategi som objekt med funksjon

I TypeScript er en strategi gjerne et objekt med en navngitt funksjon. Konteksten er en komponent eller en vanlig funksjon som tar strategien som parameter.

```typescript
type SortStrategy = {
    name: string;
    sort: (arr: readonly number[]) => number[];
};

const quickSortStrategy: SortStrategy = {
    name: "Quick Sort",
    sort: (arr) => { /* ... */ },
};

// Kontekst — velg strategi og kjør:
function applySort(strategy: SortStrategy, data: number[]): number[] {
    return strategy.sort(data);
}

// I React:
const [strategy, setStrategy] = useState<SortStrategy>(quickSortStrategy);
const sorted = strategy.sort(data);
```

---

## Forskjellen fra tilstandsmaskinen

| | Tilstandsmaskin | Strategimønsteret |
|---|---|---|
| **Spørsmål** | «Hva *er* systemet nå?» | «*Hvordan* skal systemet gjøre dette?» |
| **Bytte** | Styres av hendelser og overganger | Styres av klienten/brukeren |
| **Hukommelse** | Tilstanden huskes | Strategien er tilstandsløs |
| **Antall aktive** | Alltid én tilstand | Kan ha flere strategier i én kontekst |

---

## Oversikt over eksemplene

| Steg | Tema | Kompleksitet | Nye konsepter |
|------|------|-------------|---------------|
| [01 — Sortering](./01_sorting/) | Sorteringsalgoritmer | Grunnleggende | Grensesnitt, konkrete strategier, kontekst |
| [02 — Betaling](./02_payment/) | Betalingsmetoder | Middels | Strategi med parametere, kjøretidsbytte |
| [03 — Rapporteksport](./03_report_export/) | Filtrering og eksport | Avansert | Flere strategier i én kontekst, komposisjon |

---

## Ressurser

- [Refactoring Guru — Strategy Pattern](https://refactoring.guru/design-patterns/strategy)
- [Wikipedia: Strategy pattern](https://en.wikipedia.org/wiki/Strategy_pattern)
- [Head First Design Patterns](https://www.oreilly.com/library/view/head-first-design/0596007124/)
