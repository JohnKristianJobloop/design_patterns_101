import type { LogEntry } from "../orderProcessing";

interface TransitionLogProps {
  log: LogEntry[];
}

export default function TransitionLog({ log }: TransitionLogProps) {
  if (log.length === 0) return null;

  return (
    <div className="log-panel">
      <h3 className="log-heading">Transisjonslogg</h3>
      {log.map((entry, i) => (
        <div key={i} className="log-entry">
          <span className="log-time">{entry.at}</span>
          <span className="log-transition">
            {entry.from} → <strong>{entry.to}</strong>
          </span>
          <span className="log-event">{entry.event}</span>
        </div>
      ))}
    </div>
  );
}
