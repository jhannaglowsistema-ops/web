import type { APIRoute } from "astro";
import { db } from "@/db";
import { products, productImages, categories } from "@/db/schema";
import { eq, and, like, sql, desc } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";
import { uniqueSlug } from "@/lib/slug";

const PAGE_SIZE = 20;

export const GET: APIRoute = async ({ url, cookies }) => {
  requireAuth(cookies);

  const search = url.searchParams.get("q") || "";
  const categoryId = url.searchParams.get("category");
  const status = url.searchParams.get("status");
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1"));

  const conditions = [];
  if (search) conditions.push(like(products.name, `%${search}%`));
  if (categoryId) conditions.push(eq(products.categoryId, parseInt(categoryId)));
  if (status === "active") conditions.push(eq(products.active, true));
  if (status === "inactive") conditions.push(eq(products.active, false));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [countResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(products)
    .where(where);

  const total = countResult?.count ?? 0;

  const items = await db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      brand: products.brand,
      price: products.price,
      stock: products.stock,
      active: products.active,
      featured: products.featured,
      categoryId: products.categoryId,
      categoryName: categories.name,
      categoryColor: categories.color,
      createdAt: products.createdAt,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(where)
    .orderBy(desc(products.createdAt))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  const productIds = items.map((p) => p.id);
  const images =
    productIds.length > 0
      ? await db
          .select()
          .from(productImages)
          .where(
            sql`${productImages.productId} IN (${sql.join(
              productIds.map((id) => sql`${id}`),
              sql`, `
            )}) AND ${productImages.isPrimary} = 1`
          )
      : [];

  const imageMap = new Map(images.map((img) => [img.productId, img.url]));

  const result = items.map((p) => ({
    ...p,
    image: imageMap.get(p.id) || null,
  }));

  return new Response(
    JSON.stringify({
      items: result,
      total,
      page,
      pageSize: PAGE_SIZE,
      totalPages: Math.ceil(total / PAGE_SIZE),
    }),
    { headers: { "Content-Type": "application/json" } }
  );
};

export const POST: APIRoute = async ({ request, cookies }) => {
  requireAuth(cookies);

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

    const existing = await db.select({ slug: products.slug }).from(products);
    const slug = uniqueSlug(
      name,
      existing.map((p) => p.slug)
    );

    const [product] = await db
      .insert(products)
      .values({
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
      })
      .returning();

    if (images?.length) {
      await db.insert(productImages).values(
        images.slice(0, 6).map(
          (img: { url: string; isPrimary: boolean }, i: number) => ({
            productId: product.id,
            url: img.url,
            sortOrder: i,
            isPrimary: img.isPrimary || i === 0,
          })
        )
      );
    }

    return new Response(JSON.stringify(product), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return new Response(
      JSON.stringify({ error: "Error al crear producto" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};
