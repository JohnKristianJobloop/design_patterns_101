import type { OrderState, OrderEvent } from "../orderProcessing";

interface ActionButtonsProps {
  order: OrderState;
  dispatch: (event: OrderEvent) => void;
}

export default function ActionButtons({ order, dispatch }: ActionButtonsProps) {
  switch (order.type) {
    case "draft":
      return (
        <button className="btn btn-blue" onClick={() => dispatch({ type: "SUBMIT" })}>
          Send inn ordre
        </button>
      );
    case "pending":
      return (
        <>
          <button className="btn btn-green" onClick={() => dispatch({ type: "CONFIRM", warehouseId: "LAGER-OSLO" })}>
            Bekreft (lager)
          </button>
          <button className="btn btn-red" onClick={() => dispatch({ type: "CANCEL", reason: "Kunden angret" })}>
            Kanseller
          </button>
        </>
      );
    case "confirmed":
      return (
        <>
          <button className="btn btn-green" onClick={() => dispatch({ type: "SHIP", trackingNumber: "NO-12345678" })}>
            Marker som sendt
          </button>
          <button className="btn btn-red" onClick={() => dispatch({ type: "CANCEL", reason: "Utsolgt" })}>
            Kanseller
          </button>
        </>
      );
    case "shipped":
      return (
        <button className="btn btn-green" onClick={() => dispatch({ type: "DELIVER" })}>
          Marker som levert
        </button>
      );
    case "delivered":
      return (
        <button className="btn btn-yellow" onClick={() => dispatch({ type: "REQUEST_REFUND" })}>
          Be om refusjon
        </button>
      );
    default:
      return <p className="no-actions">Ingen tilgjengelige handlinger.</p>;
  }
}
