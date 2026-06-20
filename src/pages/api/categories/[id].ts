import type { APIRoute } from "astro";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";
import { slugify, uniqueSlug } from "@/lib/slug";

export const PATCH: APIRoute = async ({ params, request, cookies }) => {
  requireAuth(cookies);
  const id = parseInt(params.id || "");
  if (isNaN(id)) {
    return new Response(JSON.stringify({ error: "ID inválido" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
  try {
    const body = await request.json();
    if (typeof body.isActive !== "boolean") {
      return new Response(JSON.stringify({ error: "isActive requerido" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    await db.update(categories).set({ isActive: body.isActive }).where(eq(categories.id, id));
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "Content-Type": "application/json" } });
  } catch {
    return new Response(JSON.stringify({ error: "Error al actualizar estado" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};

export const PUT: APIRoute = async ({ params, request, cookies }) => {
  requireAuth(cookies);

  const id = parseInt(params.id || "");
  if (isNaN(id)) {
    return new Response(JSON.stringify({ error: "ID inválido" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const body = await request.json();
    const { name, color, description } = body;

    if (!name?.trim()) {
      return new Response(
        JSON.stringify({ error: "El nombre es requerido" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const existing = await db
      .select({ slug: categories.slug })
      .from(categories)
      .where(sql`${categories.id} != ${id}`);
    const slug = uniqueSlug(
      name,
      existing.map((c) => c.slug)
    );

    const [updated] = await db
      .update(categories)
      .set({
        name: name.trim(),
        slug,
        color: color || "#FF69B4",
        description: description?.trim() || null,
      })
      .where(eq(categories.id, id))
      .returning();

    if (!updated) {
      return new Response(JSON.stringify({ error: "Categoría no encontrada" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify(updated), {
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return new Response(
      JSON.stringify({ error: "Error al actualizar categoría" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};

export const DELETE: APIRoute = async ({ params, cookies }) => {
  requireAuth(cookies);

  const id = parseInt(params.id || "");
  if (isNaN(id)) {
    return new Response(JSON.stringify({ error: "ID inválido" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const productCount = await db
    .select({ count: sql<number>`count(*)` })
    .from(products)
    .where(eq(products.categoryId, id));

  if (productCount[0]?.count > 0) {
    return new Response(
      JSON.stringify({
        error: "No se puede eliminar una categoría que tiene productos asociados",
      }),
      { status: 409, headers: { "Content-Type": "application/json" } }
    );
  }

  const [deleted] = await db
    .delete(categories)
    .where(eq(categories.id, id))
    .returning();

  if (!deleted) {
    return new Response(JSON.stringify({ error: "Categoría no encontrada" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ success: true }), {
    headers: { "Content-Type": "application/json" },
  });
};
