import type { APIRoute } from "astro";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";
import { slugify, uniqueSlug } from "@/lib/slug";

export const GET: APIRoute = async ({ cookies }) => {
  requireAuth(cookies);

  const allCategories = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      color: categories.color,
      description: categories.description,
      productCount: sql<number>`count(${products.id})`.mapWith(Number),
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(categories.name);

  return new Response(JSON.stringify(allCategories), {
    headers: { "Content-Type": "application/json" },
  });
};

export const POST: APIRoute = async ({ request, cookies }) => {
  requireAuth(cookies);

  try {
    const body = await request.json();
    const { name, color, description } = body;

    if (!name?.trim()) {
      return new Response(
        JSON.stringify({ error: "El nombre es requerido" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const existing = await db.select({ slug: categories.slug }).from(categories);
    const slug = uniqueSlug(
      name,
      existing.map((c) => c.slug)
    );

    const [created] = await db
      .insert(categories)
      .values({
        name: name.trim(),
        slug,
        color: color || "#FF69B4",
        description: description?.trim() || null,
      })
      .returning();

    return new Response(JSON.stringify(created), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return new Response(
      JSON.stringify({ error: "Error al crear categoría" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};
