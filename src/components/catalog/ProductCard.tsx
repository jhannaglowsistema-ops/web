import { useState } from "react";
import { formatCLP } from "@/lib/format";
import { addToCart } from "@/stores/cart";

interface Props {
  id: number;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number | null;
  image: string | null;
  stock: number;
  categoryName?: string;
  categoryColor?: string;
}

export default function ProductCard({
  id,
  name,
  slug,
  price,
  comparePrice,
  image,
  stock,
  categoryName,
}: Props) {
  const [added, setAdded] = useState(false);

  function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    if (stock <= 0) return;
    addToCart({ productId: id, name, slug, price, image });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="group">
      <a href={`/producto/${slug}`}>
        <div className="aspect-square overflow-hidden rounded-lg bg-gray-50">
          {image ? (
            <img
              src={image}
              alt={name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-3xl text-gray-200">
              📷
            </div>
          )}
        </div>
      </a>
      <div className="mt-3 space-y-2">
        <a href={`/producto/${slug}`}>
          <h3 className="text-sm text-gray-700 transition-colors group-hover:text-primary">{name}</h3>
        </a>
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-medium text-gray-900">{formatCLP(price)}</span>
          {comparePrice && comparePrice > price && (
            <span className="text-xs text-gray-400 line-through">
              {formatCLP(comparePrice)}
            </span>
          )}
        </div>
        {stock <= 0 ? (
          <span className="inline-block text-xs text-gray-300">Sin stock</span>
        ) : (
          <button
            onClick={handleAdd}
            className="text-xs font-medium text-primary transition-colors hover:text-primary-dark"
          >
            {added ? "✓ Agregado" : "Agregar al carrito"}
          </button>
        )}
      </div>
    </div>
  );
}
