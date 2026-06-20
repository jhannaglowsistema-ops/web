import { useState, useEffect, useRef } from "react";

interface HeroData {
  hero_title: string;
  hero_description: string;
  hero_image_url: string;
  hero_cta_text: string;
  hero_cta_link: string;
}

const defaults: HeroData = {
  hero_title: "",
  hero_description: "",
  hero_image_url: "",
  hero_cta_text: "",
  hero_cta_link: "",
};

function UploadButton({ onUpload }: { onUpload: (url: string) => void }) {
  const [uploading, setUploading] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setUploading(true);
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
        credentials: "include",
      });
      const data = await res.json();
      if (res.ok && data.url) onUpload(data.url);
    } catch {
      // ignore
    }
    setUploading(false);
  }

  return (
    <div class="mt-2">
      <input
        ref={ref}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        class="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />
      <button
        type="button"
        onClick={() => ref.current?.click()}
        disabled={uploading}
        class="rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-gray-500 transition-colors hover:border-gray-300 hover:text-gray-700 disabled:opacity-50"
      >
        {uploading ? "Subiendo..." : "Subir imagen"}
      </button>
    </div>
  );
}

export default function HeroEditor() {
  const [data, setData] = useState<HeroData>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((json) => {
        setData({
          hero_title: json.hero_title || "",
          hero_description: json.hero_description || "",
          hero_image_url: json.hero_image_url || "",
          hero_cta_text: json.hero_cta_text || "",
          hero_cta_link: json.hero_cta_link || "",
        });
        setLoading(false);
      });
  }, []);

  function update(field: keyof HeroData, value: string) {
    setData((prev) => ({ ...prev, [field]: value }));
  }

  async function save() {
    setSaving(true);
    setDone(false);
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      credentials: "include",
    });
    if (res.ok) {
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    }
    setSaving(false);
  }

  if (loading) {
    return <div class="py-8 text-center text-sm text-gray-400">Cargando...</div>;
  }

  const hasContent = data.hero_title || data.hero_description || data.hero_image_url;

  return (
    <div class="space-y-5">
      <div class="space-y-1.5">
        <label class="text-sm font-medium text-gray-700">Título</label>
        <input
          type="text"
          value={data.hero_title}
          onChange={(e) => update("hero_title", e.target.value)}
          placeholder="Ej: Pack Verano Glow"
          class="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder-gray-300 transition-colors focus:border-gray-400 focus:outline-none"
        />
      </div>

      <div class="space-y-1.5">
        <label class="text-sm font-medium text-gray-700">Descripción</label>
        <textarea
          value={data.hero_description}
          onChange={(e) => update("hero_description", e.target.value)}
          placeholder="Ej: Todo lo que necesitas para brillar esta temporada"
          rows={3}
          class="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder-gray-300 transition-colors focus:border-gray-400 focus:outline-none"
        />
      </div>

      <div class="space-y-1.5">
        <label class="text-sm font-medium text-gray-700">Imagen</label>
        <input
          type="text"
          value={data.hero_image_url}
          onChange={(e) => update("hero_image_url", e.target.value)}
          placeholder="https://... o sube una imagen"
          class="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder-gray-300 transition-colors focus:border-gray-400 focus:outline-none"
        />
        <UploadButton
          onUpload={(url) => update("hero_image_url", url)}
        />
        {data.hero_image_url && (
          <img
            src={data.hero_image_url}
            alt="Preview"
            class="mt-2 h-40 w-full rounded-lg object-cover border border-gray-100"
          />
        )}
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div class="space-y-1.5">
          <label class="text-sm font-medium text-gray-700">Texto del botón</label>
          <input
            type="text"
            value={data.hero_cta_text}
            onChange={(e) => update("hero_cta_text", e.target.value)}
            placeholder="Ej: Ver colección"
            class="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder-gray-300 transition-colors focus:border-gray-400 focus:outline-none"
          />
        </div>
        <div class="space-y-1.5">
          <label class="text-sm font-medium text-gray-700">Link del botón</label>
          <input
            type="text"
            value={data.hero_cta_link}
            onChange={(e) => update("hero_cta_link", e.target.value)}
            placeholder="Ej: /catalogo?categoria=cabello"
            class="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 placeholder-gray-300 transition-colors focus:border-gray-400 focus:outline-none"
          />
        </div>
      </div>

      <div class="flex items-center gap-3 pt-2">
        <button
          onClick={save}
          disabled={saving}
          class="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-gray-800 disabled:opacity-50"
        >
          {saving ? "Guardando..." : "Guardar"}
        </button>
        {done && <span class="text-sm text-green-600">✓ Guardado</span>}
      </div>

      {hasContent && (
        <div class="border-t border-gray-100 pt-5">
          <p class="mb-3 text-xs font-medium uppercase tracking-widest text-gray-400">Vista previa</p>
          <div class="flex items-center gap-6 rounded-xl bg-gray-50 p-5">
            {data.hero_image_url && (
              <img src={data.hero_image_url} alt="" class="h-20 w-20 rounded-lg object-cover" />
            )}
            <div>
              <p class="text-sm font-medium text-gray-900">{data.hero_title || "Sin título"}</p>
              <p class="mt-0.5 text-xs text-gray-400">{data.hero_description || "Sin descripción"}</p>
              {data.hero_cta_text && (
                <span class="mt-2 inline-block text-xs font-medium text-primary">{data.hero_cta_text} →</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
