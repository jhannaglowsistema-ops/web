import type { APIRoute } from "astro";
import { createClient } from "@libsql/client";

export const GET: APIRoute = async () => {
  try {
    const tursoUrl = process.env.TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_AUTH_TOKEN;

    if (!tursoUrl) return new Response("TURSO_DATABASE_URL not set", { status: 500 });

    const c = createClient({ url: tursoUrl, authToken });

    const results: string[] = [];

    try {
      await c.execute("ALTER TABLE products ADD COLUMN featured INTEGER NOT NULL DEFAULT 0");
      results.push("Column 'featured' added to products.");
    } catch {
      results.push("Column 'featured' already exists.");
    }

    try {
      await c.execute("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '')");
      results.push("Table 'settings' created.");
    } catch {
      results.push("Table 'settings' already exists.");
    }

    await c.close();

    return new Response("Migration completed:\n" + results.join("\n"), {
      headers: { "Content-Type": "text/plain" },
    });
  } catch (e) {
    return new Response("Migration failed: " + (e instanceof Error ? e.message : String(e)), {
      status: 500,
    });
  }
};
