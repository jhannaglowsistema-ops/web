import { useState, useEffect } from "react";

interface Category {
  id: number;
  name: string;
  color: string;
  description: string | null;
  productCount: number;
  isActive: boolean;
}

export default function CategoriesManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", color: "#FF69B4", description: "" });
  const [saving, setSaving] = useState(false);

  async function fetchCategories() {
    setLoading(true);
    const res = await fetch("/api/categories");
    const data = await res.json();
    setCategories(data);
    setLoading(false);
  }

  useEffect(() => {
    fetchCategories();
  }, []);

  function startEdit(cat: Category) {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      color: cat.color,
      description: cat.description || "",
    });
    setShowCreate(false);
  }

  function startCreate() {
    setShowCreate(true);
    setEditingId(null);
    setForm({ name: "", color: "#FF69B4", description: "" });
  }

  async function handleSave() {
    if (!form.name.trim()) {
      setError("El nombre es requerido");
      return;
    }

    setSaving(true);
    setError("");

    const url = editingId
      ? `/api/categories/${editingId}`
      : "/api/categories";
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Error al guardar");
        return;
      }

      setEditingId(null);
      setShowCreate(false);
      setForm({ name: "", color: "#FF69B4", description: "" });
      await fetchCategories();
    } catch {
      setError("Error de conexión");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number, name: string, productCount: number) {
    if (productCount > 0) {
      setError("No se puede eliminar una categoría que tiene productos asociados");
      return;
    }

    if (!confirm(`¿Eliminar categoría "${name}"?`)) return;

    setSaving(true);
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Error al eliminar");
      setSaving(false);
      return;
    }

    await fetchCategories();
    setSaving(false);
  }

  const formUI = (
    <div className="card space-y-4">
      <h3 className="font-semibold text-gray-900">
        {editingId ? "Editar categoría" : "Nueva categoría"}
      </h3>

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          Nombre *
        </label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="input-admin"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          Color
        </label>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
            className="h-10 w-10 cursor-pointer rounded-lg border-0"
          />
          <span className="text-sm text-gray-500">{form.color}</span>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          Descripción
        </label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="input-admin"
          rows={2}
        />
      </div>

      <div className="flex gap-2">
        <button onClick={handleSave} disabled={saving} className="btn-admin">
          {saving ? "Guardando..." : "Guardar"}
        </button>
        <button
          onClick={() => {
            setEditingId(null);
            setShowCreate(false);
            setError("");
          }}
          className="btn-secondary"
        >
          Cancelar
        </button>
      </div>
    </div>
  );

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Categorías</h1>
        {!showCreate && !editingId && (
          <button onClick={startCreate} className="btn-admin">
            + Nueva categoría
          </button>
        )}
      </div>

      {(showCreate || editingId) && <div className="mb-6">{formUI}</div>}

      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="px-6 py-12 text-center text-gray-400">Cargando...</div>
        ) : categories.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-400">
            No hay categorías aún
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Color</th>
                  <th className="px-6 py-3 font-medium">Nombre</th>
                  <th className="px-6 py-3 font-medium">Estado</th>
                  <th className="px-6 py-3 font-medium">Productos</th>
                  <th className="px-6 py-3 font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
{categories.map((cat, idx) => (
  <tr key={cat.id} className="hover:bg-gray-50">
    <td className="px-6 py-3">
      <span
        className="inline-block h-6 w-6 rounded-full"
        style={{ backgroundColor: cat.color }}
      />
    </td>
    <td className="px-6 py-3 font-medium">{cat.name}</td>
    <td className="px-6 py-3">
      <div className="flex items-center gap-3">
        <label className="flex items-center cursor-pointer select-none">
          <input
            type="checkbox"
            checked={cat.isActive}
            onChange={async (e) => {
              // Optimistic UI
              const newActive = e.target.checked;
              const prev = categories[idx];
              setCategories(cats => cats.map((c, i) => i === idx ? { ...c, isActive: newActive } : c));
              try {
                const res = await fetch(`/api/categories/${cat.id}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ isActive: newActive })
                });
                if (!res.ok) {
                  setCategories(cats => cats.map((c, i) => i === idx ? prev : c));
                  alert("Error al actualizar estado");
                }
              } catch {
                setCategories(cats => cats.map((c, i) => i === idx ? prev : c));
                alert("Error de conexión");
              }
            }}
            className="mr-2 accent-green-500"
          />
          <span className={
            cat.isActive
              ? "text-green-600 font-semibold"
              : "text-red-600 font-semibold"
          }>
            {cat.isActive ? "Activa" : "Inactiva"}
          </span>
        </label>
      </div>
    </td>
    <td className="px-6 py-3 text-gray-500">{cat.productCount}</td>
    <td className="px-6 py-3">
      <div className="flex gap-2">
        <button
          onClick={() => startEdit(cat)}
          className="text-xs text-admin-accent hover:underline"
        >
          Editar
        </button>
        <button
          onClick={() =>
            handleDelete(cat.id, cat.name, cat.productCount)
          }
          disabled={cat.productCount > 0 || saving}
          className="text-xs text-red-500 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
          title={
            cat.productCount > 0
              ? "No se puede eliminar: tiene productos"
              : ""
          }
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
    </div>
  );
}
