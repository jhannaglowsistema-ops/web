import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { mkdirSync, existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import * as schema from "./schema";

function isVercel(): boolean {
  return process.env.VERCEL === "1";
}

function createDbClient(): Client {
  const tursoUrl = process.env.TURSO_DATABASE_URL;

  if (tursoUrl) {
    return createClient({
      url: tursoUrl,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }

  if (isVercel()) {
    throw new Error(
      "Falta la variable de entorno TURSO_DATABASE_URL en Vercel. "
      + "Configúrala en el dashboard de Vercel o con 'vercel env add'."
    );
  }

  const __dirname = dirname(fileURLToPath(import.meta.url));
  const dbPath = join(__dirname, "../../data/catalog.db");
  const dataDir = dirname(dbPath);

  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true });
  }

  return createClient({ url: `file:${dbPath}` });
}

export const db = drizzle(createDbClient(), { schema });

// --- Funciones de categorías y productos avanzado ---
import { categories, products, productCategories } from "./schema";
import { eq, sql } from "drizzle-orm";

// Nueva función para obtener IDs de categorías de un producto
export async function getProductCategoryIds(productId: number): Promise<number[]> {
  const result = await db.select({ categoryId: productCategories.categoryId })
    .from(productCategories)
    .where(eq(productCategories.productId, productId));
  return result.map(row => row.categoryId);
}

// 1. Obtener todas las categorías ordenadas por nombre
export async function getCategories() {
  return db.select({
    id: categories.id,
    name: categories.name,
    slug: categories.slug,
    isActive: categories.isActive
  })
    .from(categories)
    .orderBy(categories.name);
}

// 2. Activar/desactivar una categoría
export async function toggleCategoryActive(id, isActive) {
  await db.update(categories)
    .set({ isActive })
    .where(eq(categories.id, id));
}

// 3. Asignar categorías a un producto (borrar existentes, agregar nuevas)
export async function setProductCategories(productId, categoryIds) {
  await db.delete(productCategories).where(eq(productCategories.productId, productId));
  if (categoryIds.length > 0) {
    await db.insert(productCategories).values(
      categoryIds.map(categoryId => ({ productId, categoryId }))
    );
  }
}

// 4. Obtener productos y sus categorías (array)
export async function getProducts() {
  const rows = await db.execute(sql`
    SELECT p.*, 
      GROUP_CONCAT(pc.category_id) as category_ids, 
      GROUP_CONCAT(c.name) as category_names
    FROM products p
    LEFT JOIN product_categories pc ON p.id = pc.product_id
    LEFT JOIN categories c ON pc.category_id = c.id
    GROUP BY p.id
    ORDER BY p.created_at DESC;
  `);
  return rows.map(row => ({
    ...row,
    categories: row.category_ids
      ? row.category_ids.split(",").map((id, i) => ({
          id: Number(id),
          name: row.category_names.split(",")[i]
        }))
      : []
  }));
}

