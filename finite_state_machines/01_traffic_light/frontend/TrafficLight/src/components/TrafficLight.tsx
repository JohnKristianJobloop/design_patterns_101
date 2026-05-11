import { useReducer, useEffect } from "react";
import { transition, DURATIONS, LABELS } from "../trafficLight";
import Bulb from "./Bulb";

export default function TrafficLight() {
  const [state, dispatch] = useReducer(transition, { type: "red" });

  // Automatisk overgang basert på varighet for gjeldende tilstand
  useEffect(() => {
    const timer = setTimeout(
      () => dispatch({ type: "TIMER_EXPIRED" }),
      DURATIONS[state.type]
    );
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <div className="page">
      <h1>Trafikklys</h1>

      <p className="subheading">
        Tilstand: <strong>{state.type.toUpperCase()}</strong> — {LABELS[state.type]}
      </p>

      <div className="housing">
        {(["red", "green", "yellow"] as const).map((color) => (
          <Bulb key={color} color={color} active={state.type === color} />
        ))}
      </div>

      <button
        className="advance-button"
        onClick={() => dispatch({ type: "TIMER_EXPIRED" })}
      >
        Neste fase (manuelt)
      </button>

      <div className="info-panel">
        <p>Hendelse: <code>TIMER_EXPIRED</code></p>
        <p>Neste overgang om: <strong>{DURATIONS[state.type] / 1000}s</strong></p>
      </div>
    </div>
  );
}
