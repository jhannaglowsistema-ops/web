import { useEffect, useState } from "react";
import { useStore } from "@nanostores/react";
import {
  cartItems,
  cartTotal,
  removeFromCart,
  updateQuantity,
  clearCart,
} from "@/stores/cart";
import { formatCLP } from "@/lib/format";
import { config } from "@/config";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function CartDrawer({ open, onClose }: Props) {
  const items = useStore(cartItems);
  const total = useStore(cartTotal);
  const itemList = Object.values(items);

  const [customerName, setCustomerName] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      setCustomerName("");
      setNotes("");
      setError("");
    }
  }, [open]);

  async function handleOrder() {
    if (itemList.length === 0) return;
    if (!customerName.trim()) {
      setError("Ingresa tu nombre");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: config.whatsappNumber,
          notes: notes.trim() || null,
          items: itemList.map((item) => ({
            productId: item.productId,
            productName: item.name,
            price: item.price,
            quantity: item.quantity,
          })),
        }),
      });

      if (!res.ok) throw new Error("Error al crear la orden");

      const lines = itemList.map(
        (item) =>
          `• ${item.name} x${item.quantity} — ${formatCLP(item.price * item.quantity)}`
      );
      const message = `Hola! Soy ${customerName.trim()}. Quiero los siguientes productos:\n\n${lines.join("\n")}\n\n*Total: ${formatCLP(total)}*`;
      const url = `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;
      window.location.href = url;

      clearCart();
      onClose();
    } catch {
      setError("Error al generar la orden. Intenta de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/20 transition-opacity duration-200"
          onClick={onClose}
        />
      )}

      <div
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col bg-white shadow-xl transition-transform duration-200 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="text-sm font-medium text-gray-900">Carrito</h2>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-300 transition-colors hover:bg-gray-50"
            aria-label="Cerrar carrito"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {itemList.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-gray-300">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" class="mb-3 text-gray-200">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
              <p className="text-sm">Tu carrito está vacío</p>
            </div>
          ) : (
            <div className="space-y-4">
              {itemList.map((item) => (
                <div key={item.productId} className="flex gap-3">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-14 w-14 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-gray-50 text-gray-200">
                      📷
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700 truncate">{item.name}</p>
                    <p className="text-sm text-gray-900">{formatCLP(item.price)}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity - 1)
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-sm text-gray-400 transition-colors hover:border-gray-300 hover:text-gray-600"
                        aria-label="Reducir cantidad"
                      >
                        −
                      </button>
                      <span className="min-w-6 text-center text-sm text-gray-700">{item.quantity}</span>
                      <button
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity + 1)
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-sm text-gray-400 transition-colors hover:border-gray-300 hover:text-gray-600"
                        aria-label="Aumentar cantidad"
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="ml-auto text-xs text-gray-300 transition-colors hover:text-gray-500"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="border-t border-gray-100 pt-4">
                <label class="mb-1 block text-xs font-medium text-gray-500">
                  Tu nombre
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ej: María Pérez"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder-gray-300 transition-colors focus:border-gray-400 focus:outline-none"
                />
                <label class="mt-3 mb-1 block text-xs font-medium text-gray-500">
                  Notas (opcional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej: Entregar en recepción"
                  rows={2}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder-gray-300 transition-colors focus:border-gray-400 focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {itemList.length > 0 && (
          <div className="border-t border-gray-100 px-5 py-4">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-gray-500">Total</span>
              <span className="text-lg font-medium text-gray-900">
                {formatCLP(total)}
              </span>
            </div>
            {error && (
              <p className="mb-3 text-xs text-red-400">{error}</p>
            )}
            <button
              onClick={handleOrder}
              disabled={submitting}
              className="w-full rounded-lg bg-gray-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-gray-800 disabled:opacity-50"
            >
              {submitting ? "Generando..." : "Pedir por WhatsApp"}
            </button>
            <button
              onClick={clearCart}
              className="mt-3 w-full rounded-lg px-4 py-2.5 text-xs text-gray-300 transition-colors hover:text-gray-500"
            >
              Vaciar carrito
            </button>
          </div>
        )}
      </div>
    </>
  );
}
