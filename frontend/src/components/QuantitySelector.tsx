import { Minus, Plus } from "lucide-react";

interface Props {
  quantity: number;
  max: number;
  onChange: (quantity: number) => void;
}

export default function QuantitySelector({
  quantity,
  max,
  onChange
}: Props) {
  return (
    <div className="quantity-selector">

      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={quantity <= 1}
        onClick={() => onChange(quantity - 1)}
      >
        <Minus size={16} />
      </button>

      <span>{quantity}</span>

      <button
        type="button"
        aria-label="Increase quantity"
        disabled={quantity >= max}
        onClick={() => onChange(quantity + 1)}
      >
        <Plus size={16} />
      </button>

    </div>
  );
}