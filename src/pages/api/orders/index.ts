import type { APIRoute } from "astro";
import { db } from "@/db";
import { orders, orderItems } from "@/db/schema";
import { desc } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";

export const GET: APIRoute = async ({ cookies }) => {
  requireAuth(cookies);

  const items = await db.query.orders.findMany({
    orderBy: [desc(orders.createdAt)],
    with: { items: true },
  });

  return new Response(JSON.stringify(items), {
    headers: { "Content-Type": "application/json" },
  });
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { customerName, customerPhone, notes, items } = body;

    if (!customerName?.trim() || !items?.length) {
      return new Response(
        JSON.stringify({ error: "Nombre y productos son requeridos" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const total = items.reduce(
      (sum: number, item: { price: number; quantity: number }) =>
        sum + item.price * item.quantity,
      0
    );

    const [order] = await db
      .insert(orders)
      .values({
        customerName: customerName.trim(),
        customerPhone: customerPhone?.trim() || null,
        notes: notes?.trim() || null,
        total,
        status: "pending",
      })
      .returning();

    if (items.length > 0) {
      await db.insert(orderItems).values(
        items.map(
          (item: {
            productId: number;
            productName: string;
            price: number;
            quantity: number;
          }) => ({
            orderId: order.id,
            productId: item.productId,
            productName: item.productName,
            price: item.price,
            quantity: item.quantity,
          })
        )
      );
    }

    return new Response(JSON.stringify(order), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return new Response(
      JSON.stringify({ error: "Error al crear orden" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};
