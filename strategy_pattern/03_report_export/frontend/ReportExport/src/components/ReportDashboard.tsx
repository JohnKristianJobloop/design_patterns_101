import { useState } from "react";
import {
  filterStrategies,
  exportStrategies,
  generateReport,
} from "../reportStrategies";
import type { FilterStrategy, ExportStrategy } from "../reportStrategies";

export default function ReportDashboard() {
  const [filterStrategy, setFilterStrategy] = useState<FilterStrategy>(filterStrategies[0]);
  const [exportStrategy, setExportStrategy] = useState<ExportStrategy>(exportStrategies[0]);

  const { recordCount, exportResult } = generateReport(filterStrategy, exportStrategy);

  return (
    <div className="page">
      <h1>Salgsrapport</h1>

      <div className="controls">
        <div className="control-group">
          <h3>Filterstrategi</h3>
          <div className="strategy-buttons">
            {filterStrategies.map((s) => (
              <button
                key={s.name}
                className={`strategy-btn ${filterStrategy.name === s.name ? "active" : ""}`}
                onClick={() => setFilterStrategy(s)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <h3>Eksportformat</h3>
          <div className="strategy-buttons">
            {exportStrategies.map((s) => (
              <button
                key={s.name}
                className={`strategy-btn ${exportStrategy.name === s.name ? "active" : ""}`}
                onClick={() => setExportStrategy(s)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="report-output">
        <div className="output-header">
          <span>
            Filter: <code>{filterStrategy.name}</code> &nbsp;·&nbsp; Format:{" "}
            <code>{exportStrategy.name}</code>
          </span>
          <span className="record-count">{recordCount} poster</span>
        </div>

        {exportResult.type === "table" ? (
          <table className="data-table">
            <thead>
              <tr>
                {exportResult.headers.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {exportResult.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <pre className="text-preview">{exportResult.content}</pre>
        )}
      </div>
    </div>
  );
}
