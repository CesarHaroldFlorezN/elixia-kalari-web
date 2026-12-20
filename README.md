# Elixia & Kalari — Plataforma Web, Órdenes de Pedido PDF y Tarjeta de Docencia

Aplicación web del ecosistema **Elixia & Kalari** (Jr. Pardo 330, San Ramón, Chanchamayo — Junín, Perú).

## Marcas integradas

1. **Elixia & Kalari** *(Bienestar · «Vuelve a nacer»)* — Zumo de noni y línea botánica natural.
2. **Kalari Decor** — Flores y plantas gigantes artesanales, alquiler de disfraces y venta de insumos.
3. **Kalari Aprende** — Clases particulares, asesorías académicas y talleres prácticos.

## Módulos operativos incluidos

- **Catálogo transparente por división:** Cada producto/paquete especifica explícitamente **Qué incluye** y **Qué NO incluye**, con carga directa en un clic hacia el generador de órdenes.
- **Generador de Órdenes de Pedido / Preventa PDF (`#pedidos`):**
  - Correlativos automáticos por división (`KD-`, `KA-`, `EK-`).
  - Plantilla precargada del caso real de **2 paquetes de 7 lirios gigantes (S/ 500 · Adelanto S/ 250 · Saldo S/ 250)**.
  - Bloque destacado anti-confusiones (**NO incluye / Condiciones**).
  - Cálculo de adelanto, porcentaje pagado, saldo pendiente, QR de confirmación y pie legal SUNAT (*Documento de control interno — No válido como comprobante de pago SUNAT*).
  - Descarga vectorial en PDF (`jsPDF`), mensaje listo para WhatsApp e historial con exportación a CSV (Excel) y JSON.
- **Tarjeta Personal de Docencia (`#tarjeta-docencia`):**
  - Enfocada exclusivamente en docencia (César Harold Flórez Nieto · Kalari Aprende).
  - Tarjeta digital móvil con QR y descarga de contacto `.vcf`.
  - Arte listo para imprenta en PDF: individual **90 × 50 mm** (anverso/reverso con marcas de corte) y **pliego A4 de 10 tarjetas**.
- **Panel de Configuración (`#config`):**
  - Permite completar WhatsApp comercial, RUC, Instagram, TikTok, Facebook y URL pública cuando se activen, con exportación de snippet para `src/config/siteConfig.ts`.

## Comandos

```bash
npm install
npm run dev
npm run build
```

## Dónde editar tus datos definitivos

- Datos del negocio y redes: `src/config/siteConfig.ts`
- Catálogo y precios: `src/data/catalog.ts`
