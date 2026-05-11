# Steg 02 — Vareautomat

Her introduserer vi to nye konsepter: **kontekst i tilstander** og **vakter (guards)**.

---

## Tilstandsdiagram

```
                    InsertMoney(amount)
          ┌─────────────────────────────────────────┐
          │                                         ▼
       [Idle] ──InsertMoney──► [MoneyInserted(amount)]
          ▲                          │      │
          │                          │      │ SelectProduct(name, price)
          │         Cancel           │      │ [vakt: amount >= price]
          │◄─────────────────────────┘      │
          │                                 ▼
          │◄────── Collect ────── [Dispensing(product, change)]
```

Merk at `SelectProduct` bare utløser en overgang hvis `amount >= price` (vakten er sann). Ellers forblir tilstanden den samme og brukeren får en melding.

---

## Tilstander

| Tilstand | Data | Betydning |
|----------|------|-----------|
| `IdleState` | — | Venter på mynt |
| `MoneyInsertedState` | `Amount: decimal` | Bruker har satt inn penger |
| `DispensingState` | `Product: string`, `Change: decimal` | Vare leveres ut |

## Hendelser

| Hendelse | Data | Beskrivelse |
|----------|------|-------------|
| `InsertMoney` | `Amount` | Bruker setter inn mynt/seddel |
| `SelectProduct` | `Name`, `Price` | Bruker velger en vare |
| `Cancel` | — | Bruker vil ha penger tilbake |
| `Collect` | — | Bruker hentet varen |

---

## Hva du lærer her

- **Kontekst i tilstander**: `MoneyInsertedState` bærer med seg `Amount`. Dette er sikrere enn en separat variabel fordi beløpet kun finnes *når tilstanden er riktig*.

- **Vakter**: `SelectProduct` har to mulige utfall avhengig av om `amount >= price`. I stedet for en if-setning inne i logikken, er dette en del av overgangstabellen.

- **Uforanderlig tilstand**: Hvert overgang returnerer en *ny* tilstand — den gamle er uendret. Dette gjør tilstandsmaskinen enklere å debugge og teste.

---

## Kontekst som strukturell garanti

Uten tilstandsmaskin:
```csharp
decimal? insertedAmount = null;  // null betyr "ikke i money-inserted-modus"
string? selectedProduct = null;

// Hva om insertedAmount er null og vi kaller DispenseProduct?
// Hvem sjekker det? Overalt? Et sted? Ingen?
```

Med tilstandsmaskin:
```csharp
// DispensingState kan KUN eksistere hvis noen gikk gjennom MoneyInsertedState
// og vakten amount >= price ble evaluert
sealed record DispensingState(string Product, decimal Change) : IVendingMachineState;
```

---

## Kjøre eksemplene

### Backend (C#)
```bash
dotnet script backend/VendingMachine.cs
```

### Frontend (React/TypeScript)
```tsx
import VendingMachine from './VendingMachine'

function App() {
  return <VendingMachine />
}
```
