import type { APIRoute } from "astro";
import { db } from "@/db";
import { products, productImages, categories } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";
import { uniqueSlug } from "@/lib/slug";
import { deleteImage } from "@/lib/image";

export const GET: APIRoute = async ({ params, cookies }) => {
  requireAuth(cookies);

  const id = parseInt(params.id || "");
  if (isNaN(id)) {
    return new Response(JSON.stringify({ error: "ID inválido" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const product = await db.query.products.findFirst({
    where: eq(products.id, id),
    with: {
      category: true,
      images: { orderBy: (img, { asc }) => [asc(img.sortOrder)] },
    },
  });

  if (!product) {
    return new Response(JSON.stringify({ error: "Producto no encontrado" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify(product), {
    headers: { "Content-Type": "application/json" },
  });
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
    const {
      name,
      brand,
      categoryId,
      price,
      comparePrice,
      stock,
      shortDescription,
      longDescription,
      active,
      images,
    } = body;

    if (!name?.trim() || !categoryId || price == null) {
      return new Response(
        JSON.stringify({ error: "Nombre, categoría y precio son requeridos" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const currentProduct = await db.query.products.findFirst({
      where: eq(products.id, id),
    });
    const allSlugs = await db.select({ slug: products.slug }).from(products);
    const existingSlugs = allSlugs
      .map((p) => p.slug)
      .filter((s) => s !== currentProduct?.slug);

    const slug = uniqueSlug(name, existingSlugs);

    const [updated] = await db
      .update(products)
      .set({
        name: name.trim(),
        slug,
        brand: brand?.trim() || null,
        categoryId: parseInt(categoryId),
        price: parseFloat(price),
        comparePrice: comparePrice ? parseFloat(comparePrice) : null,
        stock: parseInt(stock) || 0,
        shortDescription: shortDescription?.trim() || null,
        longDescription: longDescription?.trim() || null,
        active: active !== false,
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))
      .returning();

    if (!updated) {
      return new Response(JSON.stringify({ error: "Producto no encontrado" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    await db.delete(productImages).where(eq(productImages.productId, id));

    if (images?.length) {
      await db.insert(productImages).values(
        images.slice(0, 6).map(
          (img: { url: string; isPrimary: boolean }, i: number) => ({
            productId: id,
            url: img.url,
            sortOrder: i,
            isPrimary: img.isPrimary || i === 0,
          })
        )
      );
    }

    return new Response(JSON.stringify(updated), {
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return new Response(
      JSON.stringify({ error: "Error al actualizar producto" }),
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

  const images = await db
    .select()
    .from(productImages)
    .where(eq(productImages.productId, id));

  const [deleted] = await db
    .delete(products)
    .where(eq(products.id, id))
    .returning();

  if (!deleted) {
    return new Response(JSON.stringify({ error: "Producto no encontrado" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  for (const img of images) {
    try {
      await deleteImage(img.url);
    } catch {
      // ignore missing files
    }
  }

  return new Response(JSON.stringify({ success: true }), {
    headers: { "Content-Type": "application/json" },
  });
};

export const PATCH: APIRoute = async ({ params, request, cookies }) => {
  requireAuth(cookies);

  const id = parseInt(params.id || "");
  if (isNaN(id)) {
    return new Response(JSON.stringify({ error: "ID inválido" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const product = await db.query.products.findFirst({
    where: eq(products.id, id),
  });

  if (!product) {
    return new Response(JSON.stringify({ error: "Producto no encontrado" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  let updates: Record<string, unknown> = { updatedAt: new Date() };

  try {
    const body = await request.json();
    if (body.featured !== undefined) {
      await db
        .update(products)
        .set({ featured: false, updatedAt: new Date() })
        .where(eq(products.featured, true));
      updates.featured = true;
    }
    if (body.active !== undefined) {
      updates.active = body.active;
    }
  } catch {
    updates.active = !product.active;
  }

  const [updated] = await db
    .update(products)
    .set(updates)
    .where(eq(products.id, id))
    .returning();

  return new Response(JSON.stringify(updated), {
    headers: { "Content-Type": "application/json" },
  });
};
