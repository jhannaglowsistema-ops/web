import { useState } from "react";
import { formatCLP } from "@/lib/format";

interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  price: number;
  quantity: number;
}

interface Order {
  id: number;
  customerName: string;
  customerPhone: string | null;
  notes: string | null;
  total: number;
  status: string;
  createdAt: Date | number;
  items: OrderItem[];
}

interface Props {
  orders: Order[];
}

const statusConfig: Record<string, { label: string; dot: string }> = {
  pending: { label: "Pendiente", dot: "bg-yellow-400" },
  confirmed: { label: "Confirmado", dot: "bg-blue-400" },
  completed: { label: "Completado", dot: "bg-green-400" },
  cancelled: { label: "Cancelado", dot: "bg-red-400" },
};

export default function OrdersTable({ orders }: Props) {
  const [list, setList] = useState(orders);
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  function toggle(id: number) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function updateStatus(id: number, status: string) {
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
      credentials: "include",
    });
    if (res.ok) {
      setList((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status } : o))
      );
    }
  }

  return (
    <div className="divide-y divide-gray-100">
      {list.length === 0 ? (
        <div class="flex flex-col items-center justify-center py-16 text-gray-400">
          <span class="mb-2 text-3xl">📋</span>
          <p class="text-sm">No hay órdenes aún</p>
        </div>
      ) : (
        list.map((order) => {
          const created = new Date(
            typeof order.createdAt === "number"
              ? order.createdAt
              : Date.parse(String(order.createdAt))
          );
          const cfg = statusConfig[order.status] || { label: order.status, dot: "bg-gray-400" };
          const isOpen = expanded.has(order.id);

          return (
            <div key={order.id}>
              <button
                onClick={() => toggle(order.id)}
                class="flex w-full items-center gap-4 px-6 py-4 text-left transition-colors hover:bg-gray-50"
              >
                <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-medium text-gray-500">
                  #{order.id}
                </div>

                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="font-medium text-gray-900">{order.customerName}</span>
                    {order.notes && (
                      <span class="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gray-100 text-xs text-gray-400" title={order.notes}>
                        i
                      </span>
                    )}
                  </div>
                  <div class="mt-0.5 text-sm text-gray-400">
                    {order.items.length} producto{order.items.length !== 1 ? "s" : ""}
                    {order.customerPhone && (
                      <>
                        <span class="mx-1.5">·</span>
                        <a
                          href={`https://wa.me/${order.customerPhone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          class="text-primary hover:underline"
                        >
                          {order.customerPhone}
                        </a>
                      </>
                    )}
                  </div>
                </div>

                <div class="text-right">
                  <div class="font-medium text-gray-900">
                    {formatCLP(order.total)}
                  </div>
                  <div class="mt-0.5 text-xs text-gray-400">
                    {created.toLocaleDateString("es-CL", {
                      day: "numeric",
                      month: "short",
                    })}
                  </div>
                </div>

                <div class="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    class="appearance-none rounded-full border border-gray-200 bg-white px-3 py-1 pr-6 text-xs font-medium text-gray-600 transition-colors hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    {Object.entries(statusConfig).map(([val, cfg]) => (
                      <option key={val} value={val}>
                        {cfg.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div class={`text-gray-300 transition-transform ${isOpen ? "rotate-180" : ""}`}>
                  ▾
                </div>
              </button>

              {isOpen && (
                <div class="border-t border-gray-50 bg-gray-50/50 px-6 py-4">
                  <div class="space-y-2">
                    {order.items.map((item) => (
                      <div class="flex items-center justify-between rounded-lg bg-white px-4 py-2.5 text-sm shadow-sm">
                        <span class="text-gray-700">{item.productName}</span>
                        <span class="text-gray-500">
                          {formatCLP(item.price)} × {item.quantity}
                          <span class="ml-2 font-medium text-gray-700">
                            {formatCLP(item.price * item.quantity)}
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>

                  <div class="mt-3 flex items-center justify-between text-sm">
                    <div class="flex items-center gap-2">
                      <span class={`inline-block h-2 w-2 rounded-full ${cfg.dot}`} />
                      <span class="text-gray-500">{cfg.label}</span>
                    </div>
                    <div class="text-xs text-gray-400">
                      {created.toLocaleDateString("es-CL", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>

                  {order.notes && (
                    <div class="mt-3 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-500">
                      <span class="font-medium text-gray-700">Nota:</span> {order.notes}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
