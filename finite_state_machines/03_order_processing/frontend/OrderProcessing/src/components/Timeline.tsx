import { STEPS, HAPPY_PATH } from "../orderProcessing";
import type { OrderState } from "../orderProcessing";

interface TimelineProps {
  orderType: OrderState["type"];
}

export default function Timeline({ orderType }: TimelineProps) {
  const isCancelled = orderType === "cancelled";
  const currentIndex = HAPPY_PATH.indexOf(orderType);

  return (
    <div className="timeline">
      {STEPS.map((step, i) => {
        const isActive = orderType === step.key;
        const isDone = !isCancelled && currentIndex > i;
        const status = isCancelled ? "cancelled" : isDone ? "done" : isActive ? "active" : "inactive";

        return (
          <div key={step.key} className="timeline-step">
            <div className="step-badge" data-status={status}>
              {step.emoji}
            </div>
            <span className="step-label" data-active={isActive}>{step.label}</span>
            {i < STEPS.length - 1 && (
              <div className="step-connector" data-done={isDone} />
            )}
          </div>
        );
      })}
    </div>
  );
}
