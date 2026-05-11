type BulbColor = "red" | "green" | "yellow";

interface BulbProps {
  color: BulbColor;
  active: boolean;
}

export default function Bulb({ color, active }: BulbProps) {
  return (
    <div
      className={`bulb${active ? " active" : ""}`}
      data-color={color}
    />
  );
}
