# Steg 02 — Betalingsmetoder

Et mer realistisk eksempel: en kasse som kan bruke ulike betalingsmetoder. Her introduseres strategier med **parametere** og **meningsfull kontekstdata**.

---

## Struktur

```
«IPaymentStrategy»
      ^
      |___________________________________________
      |                    |                      |
CreditCardStrategy    PayPalStrategy    BankTransferStrategy

[Checkout (kontekst)]
  - _strategy: IPaymentStrategy
  - SetStrategy(strategy)
  - Pay(order) → _strategy.Process(order.Total, order.Customer)
```

---

## Strategier

| Strategi | Status | Beskrivelse |
|----------|--------|-------------|
| `CreditCardStrategy` | `Approved` | Øyeblikkelig godkjenning. Holder kortdata. |
| `PayPalStrategy` | `Completed` | Betaling via PayPal-konto. Holder e-postadresse. |
| `BankTransferStrategy` | `Pending` | Tar 1–3 virkedager. Holder kontonummer og banknavn. |

---

## Hva du lærer her

- Strategier kan **holde sin egen konfigurasjon** (kortnummer, e-post, kontonummer) — konteksten trenger ikke vite om disse detaljene
- **Kjøretidsbytte**: brukeren velger betalingsmetode og konteksten oppdateres
- Strategier kan returnere **ulike utfall** (godkjent, venter, avslått) uten at konteksten vet om det — det er klientens ansvar å tolke resultatet
- `Order`-objektet (domenedata) er atskilt fra betalingslogikken

---

## Nøkkelpunkt

`Checkout.Pay()` vet ingenting om kredittkort, PayPal eller bankoverføring. Den sender bare `(amount, customer)` til strategien og får tilbake et `PaymentResult`. Å legge til Vipps eller kryptobetaling krever bare en ny klasse — `Checkout` forblir uendret.

Strategien kapsler inn:
- Hva slags data som trengs (kortnummer, e-post, kontonummer)
- Hvilken ekstern tjeneste som kontaktes
- Hva slags statusmelding som returneres

---

## Kjøre eksemplene

### Backend (C#)
```bash
dotnet script backend/Payment.cs
```

### Frontend (React/TypeScript)
```bash
cd frontend/Payment
npm install
npm run dev
```
