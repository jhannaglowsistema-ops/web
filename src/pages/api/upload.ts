import type { APIRoute } from "astro";
import { processAndSaveImage } from "@/lib/image";
import { getAuthUser } from "@/lib/auth";

export const POST: APIRoute = async ({ request, cookies }) => {
  const user = getAuthUser(cookies);
  if (!user) {
    return new Response(
      JSON.stringify({ error: "No autorizado" }),
      { status: 401, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(contentType)) {
      return new Response(
        JSON.stringify({ error: `Content-Type debe ser uno de: ${allowedTypes.join(", ")}` }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const contentLength = parseInt(request.headers.get("content-length") || "0");
    if (contentLength > 4 * 1024 * 1024) {
      return new Response(
        JSON.stringify({ error: "La imagen no debe superar los 4MB" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const buffer = Buffer.from(await request.arrayBuffer());
    const url = await processAndSaveImage(buffer, contentType);

    return new Response(JSON.stringify({ url }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error al subir imagen";
    const isValidationError = message.includes("Formato no permitido");
    return new Response(JSON.stringify({ error: message }), {
      status: isValidationError ? 400 : 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};