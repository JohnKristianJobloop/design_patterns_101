# Tilstandsmaskiner (Finite State Machines)

En tilstandsmaskin er et av de mest nyttige og undervurderte designmønstrene i programvareutvikling. Denne serien introduserer mønsteret gjennom fire eksempler med stigende kompleksitet, med backend-kode i C# og frontend-kode i TypeScript/React.

---

## Hva er en tilstandsmaskin?

Et system befinner seg alltid i én av et **endelig antall tilstander**. Noe skjer (en hendelse), og systemet reagerer ved å gå over til en ny tilstand. Hvilken ny tilstand det blir, avhenger av hvilken tilstand man er i *nå* og hvilken hendelse som inntraff.

Det er akkurat dette en tilstandsmaskin formaliserer.

```
[Tilstand A] --hendelse--> [Tilstand B] --hendelse--> [Tilstand C]
                                             ^
                                          (vakt: betingelse må være sann)
```

### Et hverdagslig eksempel

Tenk på en dør:

```
[Lukket] --åpne--> [Åpen] --lukk--> [Lukket]
[Lukket] --lås-->  [Låst] --lås opp--> [Lukket]
[Åpen]   --lås-->  (ugyldig! kan ikke låse en åpen dør)
```

Tilstandsmaskinen gjør den siste regelen *eksplisitt* — ikke en kommentar i koden, ikke en if-setning gjemt et sted, men en strukturell umulighet.

---

## Grunnleggende begreper

| Begrep | Norsk | Forklaring |
|--------|-------|------------|
| **State** | Tilstand | En distinkt situasjon systemet kan befinne seg i |
| **Event** | Hendelse | Noe som kan utløse en overgang |
| **Transition** | Overgang | Regelen for hvilken tilstand man går til |
| **Guard** | Vakt | En betingelse som må være sann for at overgangen skjer |
| **Context** | Kontekst | Data som er knyttet til en tilstand |
| **Action** | Handling | Noe som utføres når en overgang skjer |

---

## Hvorfor bruke tilstandsmaskiner?

### Fordeler

**Eksplisitt logikk** — Alle gyldige tilstander og overganger er synlige på ett sted. Ingen skjulte if-setninger spredt utover kodebasen.

**Umulige tilstander er umulige** — Kompilatoren hjelper deg. Kode som prøver å utføre en ugyldig overgang vil enten ikke kompilere eller kaste en tydelig feil.

**Enklere testing** — Hver tilstand og overgang kan testes isolert.

**Selvdokumenterende** — Et tilstandsdiagram er forretningslogikken visualisert. Ikke-tekniske interessenter kan forstå det.

**Trygg refaktorering** — Å legge til en ny tilstand tvinger deg til å tenke gjennom alle overganger til og fra den.

### Ulemper

**Kan bli stor** — Systemer med mange tilstander og overganger krever god struktur.

**Overkill for enkle tilfeller** — En enkel boolean er nok når du bare har to tilstander.

---

## Når bør du bruke det?

- Forretningsarbeidsflyter (ordre, søknader, bookinger)
- Brukergrensesnitt-tilstander (lasting, feil, suksess, tom)
- Autentiseringsflyt
- Protokollimplementasjoner
- Spilllogikk
- Enhver komponent med et livssyklus

---

## Diskriminerte unioner (Discriminated Unions)

En diskriminert union er en type som kan være *én av flere distinkte varianter*, der hver variant kan ha sin egen data. Tenk på det som et enum med superkrefter — ikke bare en etikett, men en fullverdig type med felt.

Funksjonelle språk som F#, Elm og Rust har dette innebygd:

```fsharp
// F# — innebygd støtte
type DoorState =
    | Closed
    | Open
    | Locked of code: int   // Locked bærer med seg en PIN-kode
```

C# og TypeScript mangler native støtte, men vi kan simulere det:

| Språk | Teknikk | Kompilatorstøtte |
|-------|---------|-----------------|
| **C#** | `interface` + `sealed record` per variant | Delvis — `switch` advarer om manglende armer med `default` |
| **TypeScript** | `type` med `\|`-union + `type`-felt | Sterk — exhaustive check med `never` eller `switch` |

### Hva gir det oss?

**Umulige tilstander kan ikke representeres.** Uten diskriminert union:
```csharp
// Hva betyr det hvis begge er satt? Eller ingen?
bool isLoading = true;
string? errorMessage = "noe gikk galt";
```

Med diskriminert union:
```csharp
// Kun én av disse kan eksistere om gangen — per definisjon
sealed record LoadingState : IRequestState;
sealed record ErrorState(string Message) : IRequestState;
sealed record SuccessState<T>(T Data) : IRequestState;
```

**Kompilatoren tvinger deg til å håndtere alle varianter.** En `switch` på en diskriminert union uten en arm for hver variant gir en advarsel (C#) eller kompileringsfeil (TypeScript med `never`).

**Data er knyttet til riktig variant.** `ErrorState.Message` finnes *bare* når tilstanden er en feil — ikke som en nullable streng som kanskje er satt et sted.

---

## Mønsteret i kode

### C# — Forseglet grensesnitt med records

I C# bruker vi et grensesnitt som base og `sealed record` for hver tilstand. Dette gir oss en diskriminert union (discriminated union).

```csharp
interface IDoorState { }
sealed record ClosedState : IDoorState;
sealed record OpenState : IDoorState;
sealed record LockedState : IDoorState;

IDoorState Transition(IDoorState state, IDoorEvent @event) =>
    (state, @event) switch
    {
        (ClosedState, OpenDoor)   => new OpenState(),
        (OpenState,   CloseDoor)  => new ClosedState(),
        (ClosedState, LockDoor)   => new LockedState(),
        (LockedState, UnlockDoor) => new ClosedState(),
        _                         => throw new InvalidOperationException("Ugyldig overgang")
    };
```

### TypeScript/React — Diskriminert union med useReducer

```typescript
type DoorState = { type: 'closed' } | { type: 'open' } | { type: 'locked' }
type DoorEvent = { type: 'OPEN' } | { type: 'CLOSE' } | { type: 'LOCK' } | { type: 'UNLOCK' }

function transition(state: DoorState, event: DoorEvent): DoorState {
    switch (event.type) {
        case 'OPEN':   return state.type === 'closed' ? { type: 'open' } : state
        case 'CLOSE':  return state.type === 'open'   ? { type: 'closed' } : state
        case 'LOCK':   return state.type === 'closed' ? { type: 'locked' } : state
        case 'UNLOCK': return state.type === 'locked' ? { type: 'closed' } : state
        default:       return state
    }
}

// I en React-komponent:
const [state, dispatch] = useReducer(transition, { type: 'closed' })
```

---

## Oversikt over eksemplene

| Steg | Tema | Kompleksitet | Nye konsepter |
|------|------|-------------|---------------|
| [01 — Trafikklys](./01_traffic_light/) | Trafikklys | Grunnleggende | Tilstander, hendelser, overganger |
| [02 — Vareautomat](./02_vending_machine/) | Vareautomat | Middels | Kontekst i tilstander, vakter |
| [03 — Ordrebehandling](./03_order_processing/) | Ordrebehandling | Avansert | Forretningslogikk, flere veier, logging |
| [04 — Autentisering](./04_authentication/) | Innlogging | Kompleks | Asynkronitet, feilhåndtering, sesjonsstyring |

---

## Ressurser

- [XState](https://xstate.js.org/) — State machine-bibliotek for JavaScript/TypeScript
- [Stateless](https://github.com/dotnet-state-machine/stateless) — State machine-bibliotek for .NET
- [Wikipedia: Finite-state machine](https://en.wikipedia.org/wiki/Finite-state_machine)
