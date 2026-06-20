import { useState, useRef, useCallback } from "react";

interface ImageItem {
  url: string;
  isPrimary: boolean;
}

interface Props {
  images: ImageItem[];
  onChange: (images: ImageItem[]) => void;
}

const MAX_IMAGES = 6;

export default function ImageUploader({ images, onChange }: Props) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  const uploadFile = useCallback(
    async (file: File) => {
      if (images.length >= MAX_IMAGES) {
        setError(`Máximo ${MAX_IMAGES} imágenes por producto`);
        return;
      }

      setUploading(true);
      setError("");

      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": file.type },
          body: file,
          credentials: "include",
        });

        const text = await res.text();

        let data;
        try {
          data = JSON.parse(text);
        } catch {
          throw new Error(`Respuesta inesperada del servidor (${res.status}): ${text.slice(0, 300)}`);
        }

        if (!res.ok) {
          setError(data.error || "Error al subir imagen");
          return;
        }

        const newImages = [
          ...images,
          { url: data.url, isPrimary: images.length === 0 },
        ];
        onChange(newImages);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error de conexión al subir imagen");
      } finally {
        setUploading(false);
      }
    },
    [images, onChange]
  );

  function handleFiles(files: FileList | null) {
    if (!files) return;
    Array.from(files).forEach((file) => {
      if (images.length < MAX_IMAGES) uploadFile(file);
    });
  }

  function setPrimary(index: number) {
    onChange(images.map((img, i) => ({ ...img, isPrimary: i === index })));
  }

  function removeImage(index: number) {
    const newImages = images.filter((_, i) => i !== index);
    if (newImages.length > 0 && !newImages.some((img) => img.isPrimary)) {
      newImages[0].isPrimary = true;
    }
    onChange(newImages);
  }

  function handleDragEnd() {
    if (dragItem.current !== null && dragOverItem.current !== null) {
      const newImages = [...images];
      const dragged = newImages.splice(dragItem.current, 1)[0];
      newImages.splice(dragOverItem.current, 0, dragged);
      onChange(newImages);
    }
    dragItem.current = null;
    dragOverItem.current = null;
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileRef.current?.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-200 ${
          dragOver
            ? "border-admin-accent bg-blue-50"
            : "border-gray-200 hover:border-gray-300"
        }`}
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <p className="text-sm text-gray-500">
          {uploading
            ? "Subiendo imagen..."
            : "Arrastra imágenes aquí o haz clic para seleccionar"}
        </p>
        <p className="mt-1 text-xs text-gray-400">
          JPG, PNG, WEBP — Máximo {MAX_IMAGES} imágenes
        </p>
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-500">{error}</p>
      )}

      {images.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((img, i) => (
            <div
              key={img.url + i}
              draggable
              onDragStart={() => (dragItem.current = i)}
              onDragEnter={() => (dragOverItem.current = i)}
              onDragEnd={handleDragEnd}
              onDragOver={(e) => e.preventDefault()}
              className="group relative aspect-square cursor-grab overflow-hidden rounded-xl border border-gray-200"
            >
              <img
                src={img.url}
                alt=""
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 flex items-start justify-between bg-black/0 p-2 transition-all group-hover:bg-black/30">
                <button
                  type="button"
                  onClick={() => setPrimary(i)}
                  className={`rounded-full p-1 text-lg transition-all ${
                    img.isPrimary
                      ? "text-yellow-400"
                      : "text-white/0 group-hover:text-white/80"
                  }`}
                  title="Marcar como principal"
                >
                  ★
                </button>
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="rounded-full bg-red-500/80 p-1 text-xs text-white opacity-0 transition-all group-hover:opacity-100"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
