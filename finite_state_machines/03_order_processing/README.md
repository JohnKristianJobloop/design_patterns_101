# Steg 03 — Ordrebehandling

Et realistisk forretningseksempel med forgreninger, kanselleringsveier og overganger med rik metadata.

---

## Tilstandsdiagram

```
                    Submit
[Draft] ──────────────────────────────► [Pending]
                                             │
                           Confirm(warehouse)│
                                             ▼
                                       [Confirmed]
                                             │
                              Ship(tracking) │
                                             ▼
                                        [Shipped]
                                             │
                                    Deliver  │
                                             ▼
                                       [Delivered]
                                             │
                               RequestRefund │
                                             ▼
                                       [Refunded]

Kansellering (mulig fra flere tilstander):
[Pending]   ──Cancel──► [Cancelled]
[Confirmed] ──Cancel──► [Cancelled]
[Shipped]   ──Cancel──► (ikke tillatt — varen er på vei)
```

---

## Tilstander

| Tilstand | Data | Betydning |
|----------|------|-----------|
| `DraftState` | — | Ordre under utfylling |
| `PendingState` | `SubmittedAt` | Innsendt, venter på bekreftelse |
| `ConfirmedState` | `ConfirmedAt`, `WarehouseId` | Bekreftet, klar til pakking |
| `ShippedState` | `ShippedAt`, `TrackingNumber` | Sendt |
| `DeliveredState` | `DeliveredAt` | Mottatt |
| `CancelledState` | `CancelledAt`, `Reason` | Avlyst |
| `RefundedState` | `RefundedAt` | Refundert |

## Hendelser

| Hendelse | Data | Beskrivelse |
|----------|------|-------------|
| `SubmitOrder` | — | Bruker sender inn ordre |
| `ConfirmOrder` | `WarehouseId` | Lager bekrefter ordre |
| `ShipOrder` | `TrackingNumber` | Vare sendt |
| `DeliverOrder` | — | Vare mottatt |
| `CancelOrder` | `Reason` | Avlys ordre |
| `RequestRefund` | — | Be om refusjon |

---

## Hva du lærer her

- **Forretningsregler som strukturelle begrensninger**: Man kan ikke refundere en ordre som ikke er levert. Dette er ikke en if-setning — det er en ikke-eksisterende overgang.

- **Rik metadata per tilstand**: Hvert steg lagrer relevant data (timestamp, lager-ID, sporingsnummer). Dataene er tilgjengelige *bare når tilstanden er riktig*.

- **Transisjonslogg**: Tilstandsmaskinen kan holde historikk over alle overganger, nyttig for revisjon og debugging.

- **Parallelle feilveier**: Kansellering er mulig fra `Pending` og `Confirmed`, men ikke fra `Shipped`. Dette er eksplisitt modellert, ikke en implisitt regel i en if-blokk.

---

## Strukturell versus logisk validering

Uten FSM:
```csharp
// Spredt rundt i kodebasen:
if (order.Status == "shipped" && order.Status != "cancelled") { ... }
if (order.TrackingNumber != null) { ... }  // betyr det at den er sendt?
if (order.CancelledAt.HasValue && order.ShippedAt.HasValue) { ... }  // hva betyr dette?
```

Med FSM:
```csharp
// Kompilatoren vet at TrackingNumber KUN finnes i ShippedState
if (order is ShippedState s) {
    Console.WriteLine(s.TrackingNumber);  // null-safe per design
}
```

---

## Kjøre eksemplene

### Backend (C#)
```bash
dotnet script backend/OrderProcessing.cs
```

### Frontend (React/TypeScript)
```tsx
import OrderTracking from './OrderTracking'

function App() {
  return <OrderTracking />
}
```
