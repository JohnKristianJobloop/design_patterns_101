# useReducer og tilstandsmaskiner i React

React-hooken `useReducer` er det naturlige stedet å implementere en tilstandsmaskin i React. Den tvinger deg til å tenke på tilstand og oppdateringer på nøyaktig samme måte som FSM-mønsteret gjør.

---

## Hva er useReducer?

`useReducer` er et alternativ til `useState` for å håndtere tilstand i en komponent. I stedet for å oppdatere tilstand direkte, sender du en **hendelse** (action), og en ren funksjon — **reduceren** — avgjør hva neste tilstand blir.

```tsx
const [state, dispatch] = useReducer(reducer, initialState)
```

| Del | Tilsvarer i FSM |
|-----|-----------------|
| `state` | Gjeldende tilstand |
| `dispatch(event)` | Send en hendelse inn i maskinen |
| `reducer(state, event)` | Overgangsfunksjonen |
| `initialState` | Starttilstanden |

---

## Dataflyten

```
Bruker klikker knapp
        │
        ▼
dispatch({ type: "TIMER_EXPIRED" })   ← sender hendelsen
        │
        ▼
transition(currentState, event)       ← reduceren kalles av React
        │
        ▼
    ny tilstand                       ← React oppdaterer UI
```

Reduceren kalles **automatisk av React** når du kaller `dispatch`. Du trenger aldri å kalle `transition` direkte — det er Reacts jobb.

---

## Reduceren må være en ren funksjon

Dette er det viktigste kravet. En ren funksjon:

- **Returnerer alltid samme output for samme input** — ingen tilfeldighet
- **Har ingen sideeffekter** — ingen API-kall, ingen `setTimeout`, ingen logging

```tsx
// ✅ Ren funksjon — trygt for React
function transition(state: TrafficLightState, event: TrafficLightEvent): TrafficLightState {
  switch (event.type) {
    case "TIMER_EXPIRED":
      switch (state.type) {
        case "red":    return { type: "green" };
        case "green":  return { type: "yellow" };
        case "yellow": return { type: "red" };
      }
  }
}

// ❌ Ikke ren — sideeffekt inne i reduceren
function transition(state, event) {
  setTimeout(() => console.log("overgang!"), 0); // aldri gjør dette
  return { type: "green" };
}
```

Sideeffekter (timere, API-kall) håndteres i `useEffect` — utenfor reduceren.

---

## Trafikklys-eksemplet steg for steg

### 1. Definer tilstander og hendelser som typer

```tsx
type TrafficLightState =
  | { type: "red" }
  | { type: "green" }
  | { type: "yellow" };

type TrafficLightEvent = { type: "TIMER_EXPIRED" };
```

TypeScript vet nå nøyaktig hvilke kombinasjoner som er gyldige. En `switch` som mangler en variant gir en kompileringsfeil.

### 2. Skriv overgangsfunksjonen (reduceren)

```tsx
function transition(state: TrafficLightState, event: TrafficLightEvent): TrafficLightState {
  switch (event.type) {
    case "TIMER_EXPIRED":
      switch (state.type) {
        case "red":    return { type: "green" };
        case "green":  return { type: "yellow" };
        case "yellow": return { type: "red" };
      }
  }
}
```

Legg merke til at vi **alltid returnerer en ny tilstand** — vi muterer aldri den gamle.

### 3. Koble til komponenten med useReducer

```tsx
export default function TrafficLight() {
  const [state, dispatch] = useReducer(transition, { type: "red" });

  // Sideeffekt: automatisk overgang etter en periode
  useEffect(() => {
    const timer = setTimeout(
      () => dispatch({ type: "TIMER_EXPIRED" }),
      DURATIONS[state.type]
    );
    return () => clearTimeout(timer); // rydd opp når tilstanden endres
  }, [state]);

  return (
    <button onClick={() => dispatch({ type: "TIMER_EXPIRED" })}>
      Neste fase
    </button>
  );
}
```

`dispatch` sender hendelsen → React kaller `transition(state, event)` → ny tilstand → React rendrer på nytt.

---

## Hvorfor useReducer fremfor useState?

Med `useState` ville tilstandslogikken typisk ligge spredt i komponenten:

```tsx
// ❌ Med useState — logikken er usynlig og spredt
const [color, setColor] = useState("red");

function advance() {
  if (color === "red") setColor("green");
  else if (color === "green") setColor("yellow");
  else setColor("red");
}
```

Med `useReducer` er all overgangslogikk samlet i én testbar funksjon utenfor komponenten:

```tsx
// ✅ Med useReducer — logikken er eksplisitt og isolert
const [state, dispatch] = useReducer(transition, { type: "red" });
```

Og `transition` kan testes helt uten React:

```ts
const next = transition({ type: "red" }, { type: "TIMER_EXPIRED" });
console.log(next); // { type: "green" }
```

---

## Filstruktur i dette eksemplet

```
src/
  trafficLight.ts          ← transition, typer og konstanter (ingen React)
  components/
    TrafficLight.tsx       ← useReducer + useEffect (kobler maskinen til React)
    Bulb.tsx               ← ren presentasjonskomponent, ingen tilstand
```

`trafficLight.ts` vet ingenting om React. `TrafficLight.tsx` vet ingenting om farger eller varigheter — det er dataene i `trafficLight.ts` sin jobb. Separasjonen gjør begge delene enklere å forstå og teste.
