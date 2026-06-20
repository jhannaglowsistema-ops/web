import { db, getCategories, toggleCategoryActive, setProductCategories, getProducts } from "./index";
import { categories, products } from "./schema";

async function main() {
  // 1. Crear dos categorías si no existen
  const existingCats = await getCategories();
  let cat1 = existingCats.find(c => c.slug === "skincare");
  let cat2 = existingCats.find(c => c.slug === "maquillaje");

  if (!cat1) {
    const [id] = await db.insert(categories).values({ name: "Skincare", slug: "skincare", color: "#FFB6C1", description: "Cuidado de la piel", isActive: true });
    cat1 = { id, name: "Skincare", slug: "skincare", isActive: true };
  }
  if (!cat2) {
    const [id] = await db.insert(categories).values({ name: "Maquillaje", slug: "maquillaje", color: "#FF69B4", description: "Productos de maquillaje", isActive: true });
    cat2 = { id, name: "Maquillaje", slug: "maquillaje", isActive: true };
  }
  console.log("Categorías actuales:", await getCategories());

  // 2. Crear producto demo
  let [demoProduct] = await db.select().from(products).where(products.slug.eq("demo-product"));
  if (!demoProduct) {
    const [id] = await db.insert(products).values({
      name: "Producto Demo",
      slug: "demo-product",
      price: 100,
      stock: 5,
      categoryId: cat1.id,
      active: true,
      featured: false,
      comparePrice: 120,
      shortDescription: "Producto de prueba",
      longDescription: "Descripción larga de demo",
      brand: "TestMarca"
    });
    demoProduct = { id, name: "Producto Demo", slug: "demo-product", price: 100, stock: 5, categoryId: cat1.id };
  }

  // 3. Asignar categorías al producto
  await setProductCategories(demoProduct.id, [cat1.id, cat2.id]);
  
  // 4. Consultar productos con categorías
  const prods = await getProducts();
  console.log("Productos:", JSON.stringify(prods, null, 2));

  // 5. Cambiar estado de una categoría
  await toggleCategoryActive(cat1.id, false);
  console.log(`Categoría ${cat1.id} está ahora activa=false`, await getCategories());

  // 6. Restaurar estado
  await toggleCategoryActive(cat1.id, true);
}

main().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
