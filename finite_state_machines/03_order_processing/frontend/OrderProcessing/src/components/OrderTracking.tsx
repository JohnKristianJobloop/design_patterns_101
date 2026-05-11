import { useReducer } from "react";
import { transition } from "../orderProcessing";
import Timeline from "./Timeline";
import StatusDetails from "./StatusDetails";
import ActionButtons from "./ActionButtons";
import TransitionLog from "./TransitionLog";

export default function OrderTracking() {
  const [machine, dispatch] = useReducer(transition, {
    order: { type: "draft" },
    log: [],
  });

  const { order, log } = machine;

  return (
    <div className="page">
      <h1>📦 Ordresporing</h1>

      <Timeline orderType={order.type} />

      <div className="status-panel">
        <StatusDetails order={order} />
      </div>

      <div className="actions">
        <ActionButtons order={order} dispatch={dispatch} />
      </div>

      <TransitionLog log={log} />
    </div>
  );
}
