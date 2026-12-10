import { absoluteTitle, docsBrowserPageTitle } from "@/lib/branding";
import { publicRobots } from "@/lib/seo/robots";
import { canonicalUrl } from "@/lib/seo/site-url";
import { getSimplefactuDocsApiBaseUrl } from "@/lib/simplefactu/client";
import { buildOpenApiServerList } from "@/lib/docs/rewrite-openapi-servers";
import {
  DOCS_API_CANCEL_INVOICE_HASH,
  DOCS_API_INVOICE_RECORDS_HASH,
  DOCS_API_INVOICES_LOOKUP_HASH,
  DOCS_API_JOB_HASH,
  DOCS_API_ME_PLAN_HASH,
  DOCS_API_SEND_INVOICE_HASH,
  DOCS_API_VERIFY_NIF_HASH,
} from "@/lib/docs/api-reference-links";
import { ApiReferenceClient } from "./ApiReferenceClient";

/**
 * Auto-generated API reference. Renders the simplefactu OpenAPI spec with
 * Scalar's UI: searchable, with code samples in multiple languages,
 * "try it" panels, etc.
 *
 * The spec is served by this app at /api/openapi.json, which proxies the
 * upstream simplefactu API (using SIMPLEFACTU_API_BASE_URL from the
 * server env). Keeping the proxy means:
 *   - the browser hits the same origin → no CORS to configure on the API,
 *   - the API base URL stays server-side (no NEXT_PUBLIC_* leak),
 *   - the spec is cached at the edge for an hour.
 *
 * Scalar also receives explicit `servers` + `baseServerURL` from the same
 * base URL resolution so the Try-it bar never sticks to localhost from the
 * upstream spec.
 */

export const metadata = {
  title: absoluteTitle(docsBrowserPageTitle("Referencia API")),
  robots: publicRobots,
  alternates: { canonical: canonicalUrl("/docs/api-reference") },
};

const MAIN_ENDPOINTS = [
  {
    method: "POST",
    path: "/send-invoice",
    hash: DOCS_API_SEND_INVOICE_HASH,
    summary: "Emite y firma un registro de facturación Veri*Factu (alta) ante la AEAT.",
  },
  {
    method: "POST",
    path: "/cancel-invoice",
    hash: DOCS_API_CANCEL_INVOICE_HASH,
    summary: "Anula un registro de facturación Veri*Factu enviado previamente.",
  },
  {
    method: "POST",
    path: "/verify-nif",
    hash: DOCS_API_VERIFY_NIF_HASH,
    summary: "Verifica un NIF/CIF español contra el censo de la AEAT.",
  },
  {
    method: "GET",
    path: "/invoices/lookup",
    hash: DOCS_API_INVOICES_LOOKUP_HASH,
    summary: "Consulta el estado y los detalles de una factura registrada.",
  },
  {
    method: "GET",
    path: "/me/invoice-records",
    hash: DOCS_API_INVOICE_RECORDS_HASH,
    summary: "Lista los registros de facturación emitidos por el tenant.",
  },
  {
    method: "GET",
    path: "/me/plan",
    hash: DOCS_API_ME_PLAN_HASH,
    summary: "Devuelve el plan activo, límites y consumo de la cuenta.",
  },
  {
    method: "GET",
    path: "/jobs/{jobId}",
    hash: DOCS_API_JOB_HASH,
    summary: "Consulta el estado de un trabajo asíncrono de envío o anulación.",
  },
];

export default function ApiReferencePage() {
  const scalarServers = buildOpenApiServerList(getSimplefactuDocsApiBaseUrl());
  return (
    <div className="min-w-0">
      <section className="border-b border-zinc-200 bg-white px-6 py-8 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Referencia de la API Veri*Factu (SimpleFactu)
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              API REST para emitir, firmar, encadenar y anular registros de facturación conforme al
              RD 1007/2023 y la Orden HAC/1177/2024 de la AEAT. Descarga la especificación completa
              en{" "}
              <a
                href="/api/openapi.json"
                className="font-mono text-xs underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                /api/openapi.json
              </a>
              .
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">URLs base</h2>
              <ul className="mt-2 space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                {scalarServers.map((server) => (
                  <li key={server.url}>
                    <code className="font-mono text-zinc-900 dark:text-zinc-100">{server.url}</code>{" "}
                    — {server.description}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Autenticación</h2>
              <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
                Todas las peticiones autenticadas requieren la cabecera HTTP{" "}
                <code className="font-mono text-zinc-900 dark:text-zinc-100">x-api-key</code> con tu
                clave de API de entorno sandbox o producción.
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Endpoints principales
            </h2>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {MAIN_ENDPOINTS.map((ep) => (
                <li
                  key={ep.path}
                  className="rounded-md border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-800"
                >
                  <a
                    href={ep.hash}
                    className="font-mono font-medium text-zinc-900 hover:underline dark:text-zinc-100"
                  >
                    {ep.method} {ep.path}
                  </a>
                  <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">{ep.summary}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <ApiReferenceClient specUrl="/api/openapi.json" scalarServers={scalarServers} />
    </div>
  );
}
