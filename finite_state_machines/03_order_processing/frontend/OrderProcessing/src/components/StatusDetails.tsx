import type { OrderState } from "../orderProcessing";

interface StatusDetailsProps {
  order: OrderState;
}

export default function StatusDetails({ order }: StatusDetailsProps) {
  switch (order.type) {
    case "draft":
      return <p className="status-text">Ordren er ikke innsendt ennå.</p>;
    case "pending":
      return <p className="status-text">Innsendt {order.submittedAt} — venter på bekreftelse.</p>;
    case "confirmed":
      return (
        <p className="status-text">
          Bekreftet av lager <strong>{order.warehouseId}</strong>.
        </p>
      );
    case "shipped":
      return (
        <p className="status-text">
          Sendt {order.shippedAt} — sporingsnummer: <code>{order.trackingNumber}</code>
        </p>
      );
    case "delivered":
      return <p className="status-text">Levert {order.deliveredAt}.</p>;
    case "cancelled":
      return (
        <p className="status-text status-text--red">
          ❌ Kansellert {order.cancelledAt}: {order.reason}
        </p>
      );
    case "refunded":
      return (
        <p className="status-text status-text--yellow">
          💸 Refundert {order.refundedAt}.
        </p>
      );
  }
}
