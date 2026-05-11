export type OrderState =
  | { type: "draft" }
  | { type: "pending"; submittedAt: string }
  | { type: "confirmed"; submittedAt: string; warehouseId: string }
  | { type: "shipped"; trackingNumber: string; shippedAt: string }
  | { type: "delivered"; deliveredAt: string }
  | { type: "cancelled"; reason: string; cancelledAt: string }
  | { type: "refunded"; refundedAt: string };

export type OrderEvent =
  | { type: "SUBMIT" }
  | { type: "CONFIRM"; warehouseId: string }
  | { type: "SHIP"; trackingNumber: string }
  | { type: "DELIVER" }
  | { type: "CANCEL"; reason: string }
  | { type: "REQUEST_REFUND" };

export type LogEntry = { from: string; event: string; to: string; at: string };

export type MachineState = { order: OrderState; log: LogEntry[] };

export function transition(machine: MachineState, event: OrderEvent): MachineState {
  const { order, log } = machine;
  const now = new Date().toLocaleTimeString("no-NO");

  function next(nextOrder: OrderState): MachineState {
    return {
      order: nextOrder,
      log: [...log, { from: order.type, event: event.type, to: nextOrder.type, at: now }],
    };
  }

  switch (event.type) {
    case "SUBMIT":
      if (order.type === "draft")
        return next({ type: "pending", submittedAt: now });
      break;
    case "CONFIRM":
      if (order.type === "pending")
        return next({ type: "confirmed", submittedAt: order.submittedAt, warehouseId: event.warehouseId });
      break;
    case "SHIP":
      if (order.type === "confirmed")
        return next({ type: "shipped", trackingNumber: event.trackingNumber, shippedAt: now });
      break;
    case "DELIVER":
      if (order.type === "shipped")
        return next({ type: "delivered", deliveredAt: now });
      break;
    case "CANCEL":
      if (order.type === "pending" || order.type === "confirmed")
        return next({ type: "cancelled", reason: event.reason, cancelledAt: now });
      break;
    case "REQUEST_REFUND":
      if (order.type === "delivered")
        return next({ type: "refunded", refundedAt: now });
      break;
  }

  return machine;
}

export const STEPS: { key: OrderState["type"]; label: string; emoji: string }[] = [
  { key: "draft",     label: "Utkast",    emoji: "📝" },
  { key: "pending",   label: "Innsendt",  emoji: "⏳" },
  { key: "confirmed", label: "Bekreftet", emoji: "✅" },
  { key: "shipped",   label: "Sendt",     emoji: "🚚" },
  { key: "delivered", label: "Levert",    emoji: "📦" },
];

export const HAPPY_PATH = STEPS.map((s) => s.key);
