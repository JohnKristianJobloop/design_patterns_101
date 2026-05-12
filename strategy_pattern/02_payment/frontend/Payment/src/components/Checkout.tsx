import { useState } from "react";
import { strategies, processPayment } from "../paymentStrategies";
import type { PaymentMethod, PaymentResult } from "../paymentStrategies";

const CART = [
  { name: "Laptop Pro",     quantity: 1, unitPrice: 12999 },
  { name: "Wireless Mouse", quantity: 2, unitPrice:   299 },
  { name: "USB-C Hub",      quantity: 1, unitPrice:   449 },
];

const total = CART.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

export default function Checkout() {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>(strategies[0].method);
  const [result, setResult] = useState<PaymentResult | null>(null);

  const activeStrategy = strategies.find((s) => s.method === selectedMethod)!;

  function handlePay() {
    setResult(processPayment(activeStrategy, total));
  }

  function handleReset() {
    setResult(null);
  }

  return (
    <div className="page">
      <h1>Kasse</h1>

      <div className="cart">
        <h2>Handlekurv</h2>
        <table className="cart-table">
          <thead>
            <tr>
              <th>Produkt</th>
              <th>Antall</th>
              <th>Pris</th>
            </tr>
          </thead>
          <tbody>
            {CART.map((item) => (
              <tr key={item.name}>
                <td>{item.name}</td>
                <td>{item.quantity}</td>
                <td>{(item.quantity * item.unitPrice).toLocaleString("no-NO")} kr</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={2}><strong>Totalt</strong></td>
              <td><strong>{total.toLocaleString("no-NO")} kr</strong></td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="payment-methods">
        <h2>Betalingsmetode</h2>
        <div className="method-selector">
          {strategies.map((s) => (
            <button
              key={s.method}
              className={`method-btn ${selectedMethod === s.method ? "active" : ""}`}
              onClick={() => { setSelectedMethod(s.method); setResult(null); }}
            >
              {s.label}
            </button>
          ))}
        </div>
        <p className="method-detail">{activeStrategy.description}</p>
      </div>

      {result ? (
        <div className={`result ${result.status.toLowerCase()}`}>
          <p className="result-status">{result.status}</p>
          <p>{result.message}</p>
          <p className="result-id">Transaksjons-ID: <code>{result.transactionId}</code></p>
          <button className="pay-btn" onClick={handleReset}>Ny betaling</button>
        </div>
      ) : (
        <button className="pay-btn" onClick={handlePay}>
          Betal {total.toLocaleString("no-NO")} kr med {activeStrategy.label}
        </button>
      )}

      <div className="info-panel">
        <p>Aktiv strategi: <code>{activeStrategy.method}</code></p>
      </div>
    </div>
  );
}
