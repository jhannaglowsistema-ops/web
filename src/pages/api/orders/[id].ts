import type { APIRoute } from "astro";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";

export const PATCH: APIRoute = async ({ params, request, cookies }) => {
  requireAuth(cookies);

  try {
    const id = parseInt(params.id || "");
    if (!id) {
      return new Response(JSON.stringify({ error: "ID inválido" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const body = await request.json();
    const { status } = body;

    if (!["pending", "confirmed", "completed", "cancelled"].includes(status)) {
      return new Response(JSON.stringify({ error: "Estado inválido" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const [updated] = await db
      .update(orders)
      .set({ status })
      .where(eq(orders.id, id))
      .returning();

    if (!updated) {
      return new Response(JSON.stringify({ error: "Orden no encontrada" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify(updated), {
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return new Response(JSON.stringify({ error: "Error al actualizar orden" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
