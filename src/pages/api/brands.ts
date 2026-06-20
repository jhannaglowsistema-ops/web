import type { APIRoute } from "astro";
import { db } from "@/db";
import { products } from "@/db/schema";
import { sql } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";

export const GET: APIRoute = async ({ cookies }) => {
  requireAuth(cookies);

  const brands = await db
    .selectDistinct({ brand: products.brand })
    .from(products)
    .where(sql`${products.brand} IS NOT NULL AND ${products.brand} != ''`)
    .orderBy(products.brand);

  return new Response(
    JSON.stringify(brands.map((b) => b.brand).filter(Boolean)),
    { headers: { "Content-Type": "application/json" } }
  );
};
