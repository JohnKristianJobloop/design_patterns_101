import { useReducer } from "react";
import { transition, COINS, PRODUCTS } from "../vendingMachine";
import ProductButton from "./ProductButton";
import Dispenser from "./Dispenser";

export default function VendingMachine() {
  const [state, dispatch] = useReducer(transition, { type: "idle" });

  const insertedAmount = state.type === "moneyInserted" ? state.amount : 0;
  const isDispensing = state.type === "dispensing";

  return (
    <div className="page">
      <h1>🏧 Vareautomat</h1>

      <div className="machine">
        {/* LCD-display */}
        <div className="machine-display">
          {state.type === "idle" && "Sett inn penger"}
          {state.type === "moneyInserted" && `Innestående: ${state.amount} kr`}
          {state.type === "dispensing" && `Leverer ${state.product}...`}
        </div>

        {/* Produktvalg */}
        <div className="products-grid">
          {PRODUCTS.map((p) => (
            <ProductButton
              key={p.name}
              product={p}
              machineReady={state.type === "moneyInserted"}
              canAfford={insertedAmount >= p.price}
              dispatch={dispatch}
            />
          ))}
        </div>

        {/* Uttak */}
        {isDispensing && (
          <Dispenser
            product={state.product}
            change={state.change}
            onCollect={() => dispatch({ type: "COLLECT" })}
          />
        )}
      </div>

      {/* Mynter */}
      <div className="coin-tray">
        <p className="coin-tray-label">Sett inn mynt:</p>
        <div className="coins">
          {COINS.map((coin) => (
            <button
              key={coin}
              className="coin"
              disabled={isDispensing}
              onClick={() => dispatch({ type: "INSERT_MONEY", amount: coin })}
            >
              {coin} kr
            </button>
          ))}
        </div>
      </div>

      {/* Avbryt */}
      {state.type === "moneyInserted" && (
        <button className="btn btn-red" onClick={() => dispatch({ type: "CANCEL" })}>
          Avbryt — ta tilbake {state.amount} kr
        </button>
      )}

      <pre className="debug">{JSON.stringify(state, null, 2)}</pre>
    </div>
  );
}
