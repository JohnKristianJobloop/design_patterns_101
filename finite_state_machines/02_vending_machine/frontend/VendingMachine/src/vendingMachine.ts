export type VendingMachineState =
  | { type: "idle" }
  | { type: "moneyInserted"; amount: number }
  | { type: "dispensing"; product: string; change: number };

export type VendingMachineEvent =
  | { type: "INSERT_MONEY"; amount: number }
  | { type: "SELECT_PRODUCT"; name: string; price: number }
  | { type: "CANCEL" }
  | { type: "COLLECT" };

export function transition(
  state: VendingMachineState,
  event: VendingMachineEvent
): VendingMachineState {
  switch (event.type) {
    case "INSERT_MONEY":
      if (state.type === "idle")
        return { type: "moneyInserted", amount: event.amount };
      if (state.type === "moneyInserted")
        return { type: "moneyInserted", amount: state.amount + event.amount };
      return state;

    case "SELECT_PRODUCT":
      // Vakt: nok penger
      if (state.type === "moneyInserted" && state.amount >= event.price)
        return { type: "dispensing", product: event.name, change: state.amount - event.price };
      return state;

    case "CANCEL":
      if (state.type === "moneyInserted") return { type: "idle" };
      return state;

    case "COLLECT":
      if (state.type === "dispensing") return { type: "idle" };
      return state;
  }
}

export const COINS = [1, 5, 10, 20];

export const PRODUCTS = [
  { name: "Cola",      price: 15, emoji: "🥤" },
  { name: "Sjokolade", price: 12, emoji: "🍫" },
  { name: "Chips",     price: 18, emoji: "🍟" },
  { name: "Tyggis",    price:  5, emoji: "🪄" },
] as const;

export type Product = (typeof PRODUCTS)[number];
