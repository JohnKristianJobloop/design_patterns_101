import type { Product, VendingMachineEvent } from "../vendingMachine";

interface ProductButtonProps {
  product: Product;
  machineReady: boolean;
  canAfford: boolean;
  dispatch: (event: VendingMachineEvent) => void;
}

export default function ProductButton({
  product,
  machineReady,
  canAfford,
  dispatch,
}: ProductButtonProps) {
  const state = !machineReady ? "inactive" : canAfford ? "affordable" : "unaffordable";

  return (
    <button
      className="product-button"
      data-state={state}
      disabled={!machineReady || !canAfford}
      onClick={() =>
        dispatch({ type: "SELECT_PRODUCT", name: product.name, price: product.price })
      }
    >
      <span className="product-emoji">{product.emoji}</span>
      <span className="product-name">{product.name}</span>
      <span className="product-price">{product.price} kr</span>
    </button>
  );
}
