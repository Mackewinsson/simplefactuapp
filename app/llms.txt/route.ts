import { getSiteUrl } from "@/lib/seo/site-url";

export const runtime = "nodejs";

function buildLlmsTxt(base: string): string {
  return `# Simple*Factu

> Software y API de facturación Veri*Factu para España: envío de registros a la AEAT, huellas SHA-256, encadenamiento y QR de verificación. Compatible con Veri*Factu (RD 1007/2023, OM HAC/1177/2024). Idioma principal: español (es).

Simple*Factu es un SaaS para autónomos, pymes e integradores. La app web gestiona certificados FNMT, facturas y el seguimiento de jobs; la API REST permite integrar ERPs (FactuSOL, ContaSimple, Odoo u otros) sin implementar SOAP ni mTLS en el cliente.

## Público

- Autónomos y pymes que necesitan cumplir Veri*Factu con una aplicación web.
- Desarrolladores e integradores que consumen la API REST y webhooks.

## Páginas públicas (marketing y documentación)

- ${base}/ — Inicio, producto Veri*Factu y planes
- ${base}/integraciones — Hub de integraciones ERP
- ${base}/integraciones/factusol-verifactu — FactuSOL + Veri*Factu
- ${base}/integraciones/contasimple-verifactu — ContaSimple + Veri*Factu
- ${base}/integraciones/odoo-verifactu — Odoo + Veri*Factu
- ${base}/blog — Guías Veri*Factu y AEAT
- ${base}/docs — Documentación de la API
- ${base}/docs/api-reference — Referencia OpenAPI
- ${base}/herramientas/validador-qr-verifactu — Validador QR Veri*Factu (herramienta gratuita)
- ${base}/legal/ — Aviso legal, privacidad, términos, cookies, DPA, declaración responsable

## No indexar / área privada (requiere sesión)

Las rutas /invoices, /dashboard, /settings, /admin, /partner, /customers, /products, /sign-in, /sign-up y /api/ son la aplicación autenticada; no deben citarse como documentación del producto.

## Más contexto

- Sitemap: ${base}/sitemap.xml
- robots: ${base}/robots.txt
`;
}

export function GET() {
  const body = buildLlmsTxt(getSiteUrl());
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
}