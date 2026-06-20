import type { APIRoute } from "astro";
import { setProductCategories } from "@/db";
import { requireAuth } from "@/lib/auth";

export const POST: APIRoute = async ({ params, request, cookies }) => {
  requireAuth(cookies);

  const productId = parseInt(params.id || "");
  if (isNaN(productId)) {
    return new Response(JSON.stringify({ error: "ID de producto inválido" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const body = await request.json();
    const categoryIds: number[] = body.categoryIds || [];

    if (!Array.isArray(categoryIds) || categoryIds.some(isNaN)) {
      return new Response(JSON.stringify({ error: "categoryIds inválidos" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    await setProductCategories(productId, categoryIds);

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error al establecer categorías de producto:", error);
    return new Response(
      JSON.stringify({ error: "Error interno del servidor" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};
