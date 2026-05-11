# Steg 01 — Trafikklys

Det enklest mulige eksemplet på en tilstandsmaskin: et trafikklys.

---

## Tilstandsdiagram

```
         TimerExpired              TimerExpired
  [Rød] ------------> [Grønn] ------------> [Gul]
    ^                                          |
    |________________ TimerExpired _____________|
```

Tre tilstander, én hendelse, tre overganger. Lineær syklus uten forgrening.

---

## Tilstander

| Tilstand | Betydning |
|----------|-----------|
| `RedState` | Stopp |
| `GreenState` | Kjør |
| `YellowState` | Klargjør for stopp |

## Hendelser

| Hendelse | Beskrivelse |
|----------|-------------|
| `TimerExpired` | Timeren for gjeldende fase er utløpt |

---

## Hva du lærer her

- Hvordan man modellerer tilstander som egne typer (records/union types)
- Hvordan man definerer én enkelt transition-funksjon
- Hvordan pattern matching gjør overgangene eksplisitte og uttømmende
- Hvordan `useReducer` i React speiler dette mønsteret naturlig

---

## Nøkkelpunkt

Legg merke til at det er **umulig** å hoppe fra rød direkte til gul — ikke fordi vi har lagt inn en sjekk, men fordi ingen overgangsregel eksisterer for den kombinasjonen. Kompilatoren (C#) eller `exhaustive switch` (TypeScript) hjelper oss håndheve dette.

I stedet for:
```csharp
// if (isRed && timerExpired) { isRed = false; isGreen = true; }
```

Skriver vi:
```csharp
(RedState, TimerExpired) => new GreenState()
```

---

## Kjøre eksemplene

### Backend (C#)
```bash
dotnet script backend/TrafficLight.cs
# eller: dotnet run (legg filen i et konsollprosjekt)
```

### Frontend (React/TypeScript)
Kopier `TrafficLight.tsx` inn i et React-prosjekt og importer det:
```tsx
import TrafficLight from './TrafficLight'

function App() {
  return <TrafficLight />
}
```
