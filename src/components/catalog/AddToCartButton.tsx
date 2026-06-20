import { useState } from "react";
import { addToCart } from "@/stores/cart";
import { formatCLP } from "@/lib/format";

interface Props {
  productId: number;
  name: string;
  slug: string;
  price: number;
  image: string | null;
  stock: number;
}

export default function AddToCartButton({
  productId,
  name,
  slug,
  price,
  image,
  stock,
}: Props) {
  const [added, setAdded] = useState(false);

  function handleAdd() {
    if (stock <= 0) return;
    addToCart({ productId, name, slug, price, image });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  if (stock <= 0) {
    return (
      <button disabled class="w-full rounded-lg border border-gray-200 px-6 py-3 text-sm text-gray-300">
        Sin stock
      </button>
    );
  }

  return (
    <button
      onClick={handleAdd}
      class="w-full rounded-lg bg-gray-900 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-gray-800"
    >
      {added ? "✓ Agregado" : `Agregar — ${formatCLP(price)}`}
    </button>
  );
}
