import { useState, useEffect, useCallback } from "react";
import { formatCLP } from "@/lib/format";

interface Category {
  id: number;
  name: string;
  color: string;
}

interface Product {
  id: number;
  name: string;
  brand: string | null;
  price: number;
  stock: number;
  active: boolean;
  featured: boolean;
  categoryName: string | null;
  categoryColor: string | null;
  image: string | null;
}

interface Props {
  categories: Category[];
}

export default function ProductsTable({ categories }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.set("q", search);
    if (categoryFilter) params.set("category", categoryFilter);
    if (statusFilter) params.set("status", statusFilter);

    const res = await fetch(`/api/products?${params}`);
    const data = await res.json();
    setProducts(data.items);
    setTotal(data.total);
    setTotalPages(data.totalPages);
    setLoading(false);
  }, [page, search, categoryFilter, statusFilter]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    setPage(1);
  }, [search, categoryFilter, statusFilter]);

  async function toggleActive(id: number) {
    setActionLoading(id);
    await fetch(`/api/products/${id}`, { method: "PATCH" });
    await fetchProducts();
    setActionLoading(null);
  }

  async function toggleFeatured(id: number) {
    setActionLoading(id);
    await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: true }),
    });
    await fetchProducts();
    setActionLoading(null);
  }

  async function deleteProduct(id: number, name: string) {
    if (!confirm(`¿Eliminar "${name}"? Esta acción no se puede deshacer.`)) return;
    setActionLoading(id);
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    await fetchProducts();
    setActionLoading(null);
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Productos</h1>
        <a href="/admin/products/new" className="btn-admin">
          + Nuevo producto
        </a>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          placeholder="Buscar por nombre..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-admin flex-1"
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="input-admin sm:w-48"
        >
          <option value="">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-admin sm:w-40"
        >
          <option value="">Todos los estados</option>
          <option value="active">Activos</option>
          <option value="inactive">Inactivos</option>
        </select>
      </div>

      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="px-6 py-12 text-center text-gray-400">Cargando...</div>
        ) : products.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-400">
            No se encontraron productos
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Imagen</th>
                  <th className="px-4 py-3 font-medium">Nombre</th>
                  <th className="px-4 py-3 font-medium">Categoría</th>
                  <th className="px-4 py-3 font-medium">Marca</th>
                  <th className="px-4 py-3 font-medium">Precio</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Destacado</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                          📷
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium">{p.name}</td>
                    <td className="px-4 py-3">
                      {p.categoryName && (
                        <span
                          className="inline-block rounded-full px-2.5 py-0.5 text-xs font-medium text-white"
                          style={{ backgroundColor: p.categoryColor || "#999" }}
                        >
                          {p.categoryName}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{p.brand || "—"}</td>
                    <td className="px-4 py-3">{formatCLP(p.price)}</td>
                    <td className="px-4 py-3">
                      <span className={p.stock === 0 ? "text-red-500" : ""}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {p.featured ? (
                        <span className="text-yellow-500 text-lg" title="Destacado en portada">★</span>
                      ) : (
                        <button
                          onClick={() => toggleFeatured(p.id)}
                          disabled={actionLoading === p.id}
                          className="text-lg text-gray-300 transition-colors hover:text-yellow-400 disabled:opacity-50"
                          title="Destacar en portada"
                        >
                          ☆
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          p.active
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {p.active ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <a
                          href={`/admin/products/${p.id}/edit`}
                          className="rounded-lg px-2 py-1 text-xs text-admin-accent hover:bg-blue-50"
                        >
                          Editar
                        </a>
                        <button
                          onClick={() => toggleActive(p.id)}
                          disabled={actionLoading === p.id}
                          className="rounded-lg px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                        >
                          {p.active ? "Desactivar" : "Activar"}
                        </button>
                        <button
                          onClick={() => deleteProduct(p.id, p.name)}
                          disabled={actionLoading === p.id}
                          className="rounded-lg px-2 py-1 text-xs text-red-500 hover:bg-red-50 disabled:opacity-50"
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
          <span>
            {total} producto{total !== 1 ? "s" : ""} — Página {page} de {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-secondary !px-3 !py-1.5 text-xs"
            >
              Anterior
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="btn-secondary !px-3 !py-1.5 text-xs"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
