# Elixia & Kalari — Web Pública (Fase 1)

Vitrina pública minimalista estilo Apple para el ecosistema **Elixia & Kalari** en Jr. Pardo 330, San Ramón, Chanchamayo.

## Arquitectura segura por separación

- **Esta app (`elixia-kalari-web`, repo público):** 100% vitrina pública estática sin datos privados, sin costos, sin clientes y sin herramientas administrativas expuestas.
  - **Elixia & Kalari:** Bienestar natural y zumo de noni (*«Vuelve a nacer»*).
  - **Kalari Decor:** Flores y plantas gigantes, alquiler de disfraces e insumos.
  - **Kalari Aprende:** Clases particulares, asesorías y talleres.
  - **Tarjeta Digital de Docencia (`#docencia`):** Exclusivamente docencia para QR.
- **App privada separada (`elixia-kalari-admin`, repo privado aparte):** Inventario privado con stock real y switch `Visible en Web: SÍ / NO`, generador de Órdenes de Pedido PDF y tarjetas de imprenta 9×5 cm.

## Cómo agregar tus fotos reales

1. Copia tus fotos (`.jpg`, `.png` o `.webp`) en `public/fotos/`:
   - `public/fotos/elixia/`
   - `public/fotos/decor-flores/`
   - `public/fotos/decor-disfraces/`
   - `public/fotos/decor-insumos/`
   - `public/fotos/aprende/`
2. En `src/data/catalog.ts`, agrega las rutas en `images: ['./fotos/decor-flores/mi-foto.jpg']` (o exporta `catalog.ts` desde tu app privada `elixia-kalari-admin`).

## Comandos

```bash
npm install
npm run dev
npm run build
```
