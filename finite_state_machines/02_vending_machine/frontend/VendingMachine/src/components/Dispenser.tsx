import { PRODUCTS } from "../vendingMachine";

interface DispenserProps {
  product: string;
  change: number;
  onCollect: () => void;
}

export default function Dispenser({ product, change, onCollect }: DispenserProps) {
  const emoji = PRODUCTS.find((p) => p.name === product)?.emoji;

  return (
    <div className="dispenser">
      <p className="dispenser-label">
        {emoji} {product} er klar!
      </p>
      {change > 0 && (
        <p className="dispenser-change">Vekslepenger: {change} kr</p>
      )}
      <button className="btn btn-green" onClick={onCollect}>
        Hent vare
      </button>
    </div>
  );
}
