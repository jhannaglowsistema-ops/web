# Mi Catálogo Beauty

Catálogo de productos de belleza con panel de administración. Construido con Astro, React, TailwindCSS y SQLite.

## Requisitos

- Node.js 18 o superior
- npm

## Instalación

```bash
npm install
```

## Configuración

Edita el archivo `src/config.ts` con los datos de tu tienda:

```typescript
export const config = {
  storeName: "Mi Catálogo Beauty",
  storeTagline: "Productos de belleza y cosmética",
  whatsappNumber: "56912345678", // número sin + ni espacios
  contactEmail: "admin@ejemplo.com",
  primaryColor: "#FF69B4",
  currency: "CLP",
  currencySymbol: "$",
}
```

## Inicializar la base de datos

```bash
npm run db:push
npm run db:seed
```

Esto crea la base de datos SQLite en `data/catalog.db` y carga el usuario administrador y categorías de ejemplo.

## Credenciales iniciales del admin

| Campo      | Valor      |
|------------|------------|
| Usuario    | `admin`    |
| Contraseña | `admin123` |

Accede al panel en: [http://localhost:4321/admin](http://localhost:4321/admin)

**Importante:** Cambia la contraseña del admin en producción.

## Desarrollo

```bash
npm run dev
```

El sitio estará disponible en `http://localhost:4321`.

## Build para producción

```bash
npm run build
```

## Despliegue en Vercel

Para que la subida de imágenes funcione en Vercel, debes configurar almacenamiento remoto:

1. Crea un store de Vercel Blob.
2. Agrega la variable `BLOB_READ_WRITE_TOKEN` en **Project Settings → Environment Variables**.
3. Agrega también las variables de base de datos (`TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`) y `JWT_SECRET`.
4. Vuelve a desplegar la aplicación.

Sin `BLOB_READ_WRITE_TOKEN`, el endpoint `POST /api/upload` devolverá error en Vercel.

## Despliegue en servidor

Este proyecto usa el adaptador Node de Astro en modo standalone y SQLite local (vía `@libsql/client`, sin compilación nativa).

1. Ejecuta el build en el servidor:

```bash
npm install
npm run db:push
npm run db:seed
npm run build
```

2. Inicia el servidor:

```bash
node ./dist/server/entry.mjs
```

3. Configura una variable de entorno para producción:

```bash
JWT_SECRET=tu-clave-secreta-muy-segura
```

4. Asegúrate de que la carpeta `public/uploads/` tenga permisos de escritura para subir imágenes.

### Con PM2 (recomendado)

```bash
pm2 start dist/server/entry.mjs --name jhannaglow
```

### Con proxy inverso (Nginx)

Configura Nginx para redirigir el tráfico al puerto donde corre la app (por defecto 4321):

```nginx
server {
    listen 80;
    server_name tudominio.com;

    location / {
        proxy_pass http://127.0.0.1:4321;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Estructura del proyecto

```
src/
├── config.ts          # Configuración de la tienda
├── db/                # Schema y seed de SQLite
├── lib/               # Utilidades (auth, formato, imágenes)
├── pages/
│   ├── admin/         # Panel de administración
│   ├── api/           # Endpoints REST
│   ├── catalogo.astro # Catálogo público
│   └── producto/      # Detalle de producto
├── components/
│   ├── admin/         # Componentes del panel
│   └── catalog/       # Componentes del catálogo
└── stores/            # Carrito (localStorage)
```

## Scripts disponibles

| Script          | Descripción                        |
|-----------------|------------------------------------|
| `npm run dev`   | Servidor de desarrollo             |
| `npm run build` | Build de producción                |
| `npm run db:push` | Aplica el schema a SQLite        |
| `npm run db:seed` | Crea usuario admin y categorías  |

## Notas

- Los precios se muestran en formato chileno: $1.990, $12.500
- El carrito persiste en localStorage del navegador
- Las imágenes se comprimen automáticamente al subir (máx. 800px, calidad 80%)
- No hay pasarela de pagos: los pedidos se envían por WhatsApp
