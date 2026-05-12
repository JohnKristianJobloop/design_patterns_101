import { useState } from "react";
import { strategies } from "../sortingStrategies";
import type { SortStrategy } from "../sortingStrategies";

const ORIGINAL = [64, 34, 25, 12, 22, 11, 90];

export default function SortingDemo() {
  const [selected, setSelected] = useState<SortStrategy>(strategies[0]);
  const sorted = selected.sort(ORIGINAL);

  return (
    <div className="page">
      <h1>Sorteringsstrategier</h1>
      <p className="subheading">Velg en algoritme. Konteksten delegerer til strategien</p>

      <div className="array-display">
        <label>Original array:</label>
        <div className="array">
          {ORIGINAL.map((n, i) => (
            <span key={i} className="array-item">{n}</span>
          ))}
        </div>
      </div>

      <div className="strategy-buttons">
        {strategies.map((s) => (
          <button
            key={s.name}
            className={`strategy-btn ${selected.name === s.name ? "active" : ""}`}
            onClick={() => setSelected(s)}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div className="array-display">
        <label>
          Sortert med <strong>{selected.name}</strong>:
        </label>
        <div className="array">
          {sorted.map((n, i) => (
            <span key={i} className="array-item sorted">{n}</span>
          ))}
        </div>
      </div>

      <div className="info-panel">
        <p>Aktiv strategi: <code>{selected.name}</code></p>
        <p>Elementer: <strong>{ORIGINAL.length}</strong></p>
      </div>
    </div>
  );
}
