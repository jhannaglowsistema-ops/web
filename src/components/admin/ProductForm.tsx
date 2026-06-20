import { useState, useEffect } from "react";
import ImageUploader from "./ImageUploader";

interface Category {
  id: number;
  name: string;
}

interface ImageItem {
  url: string;
  isPrimary: boolean;
}

interface ProductData {
  id?: number;
  name: string;
  brand: string;
  // categoryId: string; // Ya no es una sola categoría
  price: string;
  comparePrice: string;
  stock: string;
  shortDescription: string;
  longDescription: string;
  active: boolean;
  images: ImageItem[];
  selectedCategoryIds?: number[]; // Nuevas categorías seleccionadas
}

interface Props {
  categories: Category[];
  product?: ProductData;
}

export default function ProductForm({ categories, product }: Props) {
  const [form, setForm] = useState<ProductData>({
    name: "",
    brand: "",
    // categoryId: "", // Ya no es una sola categoría
    price: "",
    comparePrice: "",
    stock: "0",
    shortDescription: "",
    longDescription: "",
    active: true,
    images: [],
    selectedCategoryIds: [], // Inicializar con un array vacío
  });
  const [brands, setBrands] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isEdit = !!product?.id;

  useEffect(() => {
    if (product) {
      setForm({
        ...product,
        // Asegurarse de que selectedCategoryIds sea un array, aunque venga indefinido
        selectedCategoryIds: product.selectedCategoryIds || [],
      });
    }
    fetch("/api/brands")
      .then((r) => r.json())
      .then(setBrands)
      .catch(() => {});
  }, [product]);

  // Eliminar la función update que maneja categoryId si ya no se usa
  function update(field: keyof ProductData, value: unknown) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleCategoryChange(categoryId: number, isChecked: boolean) {
    setForm(prev => {
      const currentSelected = new Set(prev.selectedCategoryIds);
      if (isChecked) {
        currentSelected.add(categoryId);
      } else {
        currentSelected.delete(categoryId);
      }
      return { ...prev, selectedCategoryIds: Array.from(currentSelected) };
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      ...form,
      // categoryId: parseInt(form.categoryId), // Eliminar categoryId del payload principal
      price: parseFloat(form.price),
      comparePrice: form.comparePrice ? parseFloat(form.comparePrice) : null,
      stock: parseInt(form.stock) || 0,
      // Eliminar selectedCategoryIds del payload del producto principal para que no se envíe a /api/products
      selectedCategoryIds: undefined,
    };

    try {
      const url = isEdit ? `/api/products/${product!.id}` : "/api/products";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

       if (!res.ok) {
         setError(data.error || "Error al guardar producto");
         return;
       }

       // Guardar categorías del producto
       if (data.id && form.selectedCategoryIds) {
         const categoryRes = await fetch(`/api/products/${data.id}/categories`, {
           method: "POST",
           headers: { "Content-Type": "application/json" },
           body: JSON.stringify({ categoryIds: form.selectedCategoryIds }),
         });
         if (!categoryRes.ok) {
           setError((await categoryRes.json()).error || "Error al guardar categorías del producto");
           // Si falla la asociación de categorías, podríamos considerar revertir el producto o simplemente loguear
           return;
         }
       }

       window.location.href = "/admin/products";
     } catch {
      setError("Error de conexión. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? "Editar producto" : "Nuevo producto"}
        </h1>
        <a href="/admin/products" className="btn-secondary text-sm">
          Cancelar
        </a>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <section className="card space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">
          Información básica
        </h2>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Nombre del producto *
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            className="input-admin"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Marca
          </label>
          <input
            type="text"
            value={form.brand}
            onChange={(e) => update("brand", e.target.value)}
            className="input-admin"
            list="brands-list"
          />
          <datalist id="brands-list">
            {brands.map((b) => (
              <option key={b} value={b} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Categoría *
          </label>
          <select
            value={form.categoryId}
            onChange={(e) => update("categoryId", e.target.value)}
            className="input-admin"
            required
          >
            <option value="">Seleccionar categoría</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => update("active", !form.active)}
            className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${
              form.active ? "bg-admin-accent" : "bg-gray-300"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform duration-200 ${
                form.active ? "translate-x-5" : ""
              }`}
            />
          </button>
          <span className="text-sm text-gray-700">
            {form.active ? "Activo" : "Inactivo"}
          </span>
        </div>
       </section>

       <section className="card space-y-4">
         <h2 className="text-lg font-semibold text-gray-900">
           Categorías del producto
         </h2>
         <div className="grid grid-cols-2 gap-4">
           {categories.map((cat) => (
             <label key={cat.id} className="flex items-center space-x-2">
               <input
                 type="checkbox"
                 checked={form.selectedCategoryIds?.includes(cat.id)}
                 onChange={(e) => handleCategoryChange(cat.id, e.target.checked)}
                 className="form-checkbox h-4 w-4 text-admin-accent rounded"
               />
               <span>{cat.name}</span>
             </label>
           ))}
         </div>
       </section>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Precio de venta * ($ CLP)
          </label>
          <input
            type="number"
            value={form.price}
            onChange={(e) => update("price", e.target.value)}
            className="input-admin"
            min="0"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Precio comparativo / tachado ($ CLP)
          </label>
          <input
            type="number"
            value={form.comparePrice}
            onChange={(e) => update("comparePrice", e.target.value)}
            className="input-admin"
            min="0"
          />
          <p className="mt-1 text-xs text-gray-400">
            Precio original o precio mayorista
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Stock disponible
          </label>
          <input
            type="number"
            value={form.stock}
            onChange={(e) => update("stock", e.target.value)}
            className="input-admin"
            min="0"
          />
        </div>
      </section>

      <section className="card space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Descripción</h2>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Descripción corta
          </label>
          <textarea
            value={form.shortDescription}
            onChange={(e) => update("shortDescription", e.target.value.slice(0, 200))}
            className="input-admin"
            rows={2}
            maxLength={200}
          />
          <p className="mt-1 text-xs text-gray-400">
            {form.shortDescription.length}/200 caracteres
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Descripción detallada
          </label>
          <textarea
            value={form.longDescription}
            onChange={(e) => update("longDescription", e.target.value)}
            className="input-admin"
            rows={6}
          />
        </div>
      </section>

      <section className="card space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Imágenes</h2>
        <ImageUploader
          images={form.images}
          onChange={(images) => update("images", images)}
        />
      </section>

      <div className="flex gap-3">
        <button type="submit" disabled={loading} className="btn-admin">
          {loading ? "Guardando..." : "Guardar producto"}
        </button>
        <a href="/admin/products" className="btn-secondary">
          Cancelar
        </a>
      </div>
    </form>
  );
}
