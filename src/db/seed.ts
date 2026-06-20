import bcrypt from "bcryptjs";
import { db } from "./index";
import { users, categories } from "./schema";

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

async function seed() {
  const existing = await db.query.users.findFirst({
    where: (u, { eq }) => eq(u.username, ADMIN_USERNAME),
  });

  if (!existing) {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await db.insert(users).values({
      username: ADMIN_USERNAME,
      passwordHash,
    });
    console.log(`✓ Usuario admin creado: ${ADMIN_USERNAME} / ${ADMIN_PASSWORD}`);
  } else {
    console.log("✓ Usuario admin ya existe");
  }

  const existingCategories = await db.query.categories.findMany();
  if (existingCategories.length === 0) {
    await db.insert(categories).values([
      {
        name: "Skincare",
        slug: "skincare",
        color: "#FFB6C1",
        description: "Cuidado de la piel",
      },
      {
        name: "Maquillaje",
        slug: "maquillaje",
        color: "#FF69B4",
        description: "Productos de maquillaje",
      },
      {
        name: "Cabello",
        slug: "cabello",
        color: "#DDA0DD",
        description: "Cuidado capilar",
      },
    ]);
    console.log("✓ Categorías de ejemplo creadas");
  } else {
    console.log("✓ Categorías ya existen");
  }

  console.log("\n¡Seed completado!");
}

seed().catch((err) => {
  console.error("Error en seed:", err);
  process.exit(1);
});
