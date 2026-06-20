import sharp from "sharp";
import { put, del } from "@vercel/blob";
import { mkdir } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";

const UPLOAD_DIR = join(process.cwd(), "public", "uploads");
const MAX_WIDTH = 800;
const QUALITY = 80;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function hasBlobToken(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function isVercelRuntime(): boolean {
  return process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV);
}

function ensureUploadStorageConfigured(): void {
  if (isVercelRuntime() && !hasBlobToken()) {
    throw new Error(
      "Falta configurar BLOB_READ_WRITE_TOKEN en Vercel para subir imágenes."
    );
  }
}

async function processImageBuffer(buffer: Buffer): Promise<Buffer> {
  return sharp(buffer)
    .resize(MAX_WIDTH, null, { withoutEnlargement: true })
    .jpeg({ quality: QUALITY })
    .toBuffer();
}

export async function processAndSaveImage(
  buffer: Buffer,
  mimeType: string
): Promise<string> {
  if (!ALLOWED_TYPES.includes(mimeType)) {
    throw new Error("Formato no permitido. Use JPG, PNG o WEBP.");
  }
  ensureUploadStorageConfigured();

  const processed = await processImageBuffer(buffer);
  const filename = `${uuidv4()}.jpg`;

  if (hasBlobToken()) {
    try {
      const blob = await put(`uploads/${filename}`, processed, {
        access: "public",
        contentType: "image/jpeg",
      });
      return blob.url;
    } catch (err) {
      throw new Error(
        `Error al subir a Vercel Blob: ${err instanceof Error ? err.message : "desconocido"}`
      );
    }
  }

  if (!existsSync(UPLOAD_DIR)) {
    await mkdir(UPLOAD_DIR, { recursive: true });
  }

  const filepath = join(UPLOAD_DIR, filename);
  await sharp(processed).toFile(filepath);

  return `/uploads/${filename}`;
}

export async function deleteImage(url: string): Promise<void> {
  if (url.startsWith("http")) {
    if (hasBlobToken()) {
      await del(url);
    }
    return;
  }

  if (url.startsWith("/uploads/")) {
    const { unlink } = await import("fs/promises");
    const filepath = join(process.cwd(), "public", url);
    try {
      await unlink(filepath);
    } catch {
      // ignore missing files
    }
  }
}
