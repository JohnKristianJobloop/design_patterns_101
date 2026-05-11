export type TrafficLightState =
  | { type: "red" }
  | { type: "green" }
  | { type: "yellow" };

export type TrafficLightEvent = { type: "TIMER_EXPIRED" };

// Ren funksjon: samme input gir alltid samme output, ingen sideeffekter.
export function transition(
  state: TrafficLightState,
  event: TrafficLightEvent
): TrafficLightState {
  switch (event.type) {
    case "TIMER_EXPIRED":
      switch (state.type) {
        case "red":    return { type: "green" };
        case "green":  return { type: "yellow" };
        case "yellow": return { type: "red" };
      }
  }
}

export const DURATIONS: Record<TrafficLightState["type"], number> = {
  red:    4000,
  green:  3000,
  yellow: 1500,
};

export const LABELS: Record<TrafficLightState["type"], string> = {
  red:    "Stopp",
  green:  "Kjør",
  yellow: "Klar",
};
