# AGENTS.md — simplefactuapp

> App **Next.js 15** (App Router) + **Clerk** + **Prisma/Postgres**: facturación y envío a **simplefactu** (Veri\*Factu). Toda la lógica AEAT, huellas y encadenamiento vive en el API; aquí solo BFF, UI y persistencia local de facturas.

## Tabla de contenidos

1. [Repositorios relacionados](#repositorios-relacionados)
2. [Visión y stack](#visión-y-stack)
3. [Mapa del código](#mapa-del-código)
4. [Variables de entorno](#variables-de-entorno)
5. [Integración con simplefactu (BFF)](#integración-con-simplefactu-bff)
6. [Seguridad](#seguridad)
7. [Rutas y producto](#rutas-y-producto)
8. [Desarrollo local](#desarrollo-local)
9. [Base de datos y Prisma](#base-de-datos-y-prisma)
10. [Tests y scripts](#tests-y-scripts)
11. [Despliegue](#despliegue)

## ⚠️ Regla Obligatoria para Agentes IA (Mandatory Pre-Commit Rule)

**ANTES DE REALIZAR CUALQUIER COMMIT O DESPLIEGUE**:
Los agentes IA **DEBEN OBLIGATORIAMENTE** ejecutar la verificación completa de tests y el build del proyecto antes de confirmar cambios.

- **Comandos de Verificación en simplefactuapp**:
  - `pnpm check && pnpm build` (o `npm run check && npm run build`).
- **Instrucciones Estrictas**:
  1. **NUNCA** realizar `git commit` ni `git push` si existen errores de linter, tipos (TypeScript), tests fallidos o errores en la compilación del paquete de producción.
  2. Si la verificación detecta fallos, el agente debe corregir la causa raíz del error y **volver a ejecutar la verificación** hasta obtener un resultado 100% limpio antes de proceder con el commit o despliegue.

---

## Repositorios relacionados

| Repo | `AGENTS.md` |
|------|-------------|
| **Front (este repo)** | Este archivo. |
| **API (simplefactu)** | [GitHub](https://github.com/Mackewinsson/simplefactu/blob/main/AGENTS.md) · [local `../simplefactu/AGENTS.md`](../simplefactu/AGENTS.md) |

Documentación de contrato HTTP del API: [INTEGRATION.md](https://github.com/Mackewinsson/simplefactu/blob/main/docs/INTEGRATION.md) · operación del API: [OPERATIONS.md](https://github.com/Mackewinsson/simplefactu/blob/main/docs/OPERATIONS.md).

---

## Visión y stack

| Capa | Tecnología |
|------|------------|
| Framework | Next.js 15 (Turbopack en `pnpm dev`), React 19, TypeScript |
| Auth | `@clerk/nextjs` — sesión; rutas protegidas en `middleware.ts` |
| Datos app | PostgreSQL + Prisma 6 (`Invoice`, `Customer`, `Product`, `UserVerifactuAccount`, …) |
| API Veri\*Factu | HTTP desde **servidor** hacia `SIMPLEFACTU_API_BASE_URL` (p. ej. `http://localhost:3000/v1`) |

**Node:** `>=22` (ver `package.json` → `engines`).

---

## Tema / colores

**Un solo fichero:** [`app/theme.css`](app/theme.css) — variables CSS (`--color-*`). Tailwind las expone en [`tailwind.config.ts`](tailwind.config.ts) (`bg-primary`, `text-accent`, `border-outline`, …). Clases reutilizables en [`app/globals.css`](app/globals.css) (`.btn-*`, `.panel`, `.input`, `.link-accent`).

No uses `gray-*`, `blue-*`, etc. en componentes nuevos; usa tokens semánticos.

## Mapa del código

```
app/
  layout.tsx, AppNav.tsx, page.tsx          Shell y home
  sign-in/ sign-up/                         Clerk
  invoices/                                 Listado, detalle, PDF, panel Veri*Factu
  invoices/new/                             Alta + Server Actions (verify NIF, envío)
  customers/ products/                      CRUD ligero
  settings/verifactu/                       Certificado PFX, onboarding, VNIF opcional
  settings/billing/                         Plan Pro (Lemon Squeezy checkout + portal)
  invoices/records/                         Archivo AEAT + export CSV
  partner/                                  Panel gestoría (sub-tenants)
  admin/                                    Panel operador (tenants, jobs, sistema, auditoría, …)
  partner-access-denied/                    Sin rol partner
  api/webhooks/clerk/                       Webhook Clerk (opcional)
  api/webhooks/lemonsqueezy/                Webhook Lemon Squeezy → Neon + sync API
lib/
  billing/                                  plans, subscription-store, feature flag
  lemonsqueezy/                             checkout client, webhook verify, tenant sync
  simplefactu/client.ts                     Cliente HTTP firmado con x-api-key (solo servidor)
  simplefactu/admin-server.ts               Llamadas con x-admin-key (provisión, admin UI)
  simplefactu/partner-server.ts             BFF /partner/* con clave partner
  partner/provision.ts                      ensurePartnerApiKey — tenant `rp_<clerkUserId>`
  auth/partner.ts                           requirePartner, PARTNER_CLERK_USER_IDS / role Clerk
  verifactu/provision.ts                    ensureVerifactuApiKey — tenant `sf_<clerkUserId>` + API key cifrada
  verifactu/crypto.ts                       Cifrado de secretos en DB (VERIFACTU_ENCRYPTION_KEY)
  simplefactu/build-*-payload.ts            Construcción cuerpos send-invoice / cancel
  simplefactu/job-sync.ts                   Sincronización estado job con filas `Invoice`
  auth/admin.ts, admin-audit.ts             Helpers admin + auditoría
  pdf/, money.ts                            PDF factura, importes
prisma/                                     schema, migraciones, seed
middleware.ts                               protect + allowlist opcional /admin
```

---

## Variables de entorno

Referencia canónica de plantillas:

| Fichero | Uso |
|---------|-----|
| [`.env.example`](.env.example) | Local → copiar a `.env.local` |
| [`.env.qa.example`](.env.qa.example) | Vercel **Preview** / Bitwarden — Lemon Squeezy test ([`docs/BILLING_QA.md`](docs/BILLING_QA.md)) |
| [`.env.prod.example`](.env.prod.example) | Vercel **Production** / Bitwarden |

En runtime las vars viven en **Vercel**, no en GitHub. Backup: Secure Notes en Bitwarden (una por entorno).

### Dónde vive cada cosa

| Almacén | Contenido |
|---------|-----------|
| **`.env.local`** (gitignored) | Desarrollo local |
| **Vercel Preview** | QA — rama `develop`, dominio `qa.simplefactu.com` |
| **Vercel Production** | Prod — rama `main`, `simplefactu.com` |
| **API VPS** (`/opt/simplefactu/deploy/.env`) | Secretos del backend — **no** duplicar en Vercel salvo `SIMPLEFACTU_ADMIN_KEY` |

El API **no** lee variables de Vercel. El front llama al API por HTTP con secretos solo en el servidor Next (Server Actions, Route Handlers).

### Por entorno (valores típicos)

| Variable | Local | Vercel Preview (QA) | Vercel Production |
|----------|-------|---------------------|-------------------|
| `SIMPLEFACTU_API_BASE_URL` | `http://localhost:3000/v1` | `https://api.qa.simplefactu.com/v1` | `https://api.simplefactu.com/v1` |
| `SIMPLEFACTU_ADMIN_KEY` | = `ADMIN_KEY` del API local | = `ADMIN_KEY` del VPS QA | = `ADMIN_KEY` del VPS prod |
| `VERIFACTU_ENCRYPTION_KEY` | clave dev propia | clave QA (distinta de prod) | clave prod nueva |
| Clerk | `pk_test_` / `sk_test_` | test | `pk_live_` / `sk_live_` |
| `DATABASE_URL` | Neon dev / local | Neon QA | Neon prod |
| `NEXT_PUBLIC_BILLING_ENABLED` | `false` | `true` (cuando actives billing QA) | `true` (live) |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3001` | `https://qa.simplefactu.com` | `https://simplefactu.com` |
| `LEMONSQUEEZY_*` | test (opcional local) | test mode + [`docs/BILLING_QA.md`](docs/BILLING_QA.md) | live keys, webhook prod |

QR de verificación AEAT: lo devuelve el API en `qrInfo.qrText` → Prisma `invoice.aeatQrText` (PDF y panel). Base URL en el VPS: `AEAT_QR_BASE_URL` / `AEAT_URL` ([API AGENTS.md](../simplefactu/AGENTS.md)).

Si `SIMPLEFACTU_ADMIN_KEY` ≠ `ADMIN_KEY` del VPS → `401 Invalid x-admin-key` en `POST /admin/tenants` y provisión.

### Catálogo (uso en código)

| Variable | Expuesta al navegador | Dónde se usa |
|----------|----------------------|--------------|
| **Clerk** | | |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Sí | `@clerk/nextjs` |
| `CLERK_SECRET_KEY` | No | Servidor Clerk |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `_SIGN_UP_URL` | Sí | Rutas auth |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` / `_AFTER_SIGN_UP_URL` | Sí | Redirects post-login |
| `CLERK_WEBHOOK_SIGNING_SECRET` | No | `app/api/webhooks/clerk` (opcional) |
| **simplefactu API** | | |
| `SIMPLEFACTU_API_BASE_URL` | No* | `lib/simplefactu/client.ts` — peticiones con `x-api-key` |
| `NEXT_PUBLIC_SIMPLEFACTU_API_BASE_URL` | Sí | Fallback en `getSimplefactuBaseUrlForDocs()` — OpenAPI en `/docs/api-reference` |
| `SIMPLEFACTU_ADMIN_KEY` | **Nunca** | `lib/simplefactu/admin-server.ts` → `x-admin-key` |
| `SIMPLEFACTU_ADMIN_FETCH_TIMEOUT_MS` | No | Timeout de `adminFetch` (default 30000) |
| **Cifrado y Veri\*Factu** | | |
| `VERIFACTU_ENCRYPTION_KEY` | No | `lib/verifactu/crypto.ts` — API keys de usuario en Prisma |
| `VERIFACTU_SI_NOMBRE_RAZON`, `VERIFACTU_SI_NIF` | No | Legacy / unused for default path — API stamps platform SIF (`PLATFORM_SI_*` en simplefactu) |
| `VERIFACTU_SI_NOMBRE`, `VERIFACTU_SI_ID`, `VERIFACTU_SI_VERSION` | No | Idem (solo relevante si se reactivara envío SI desde el BFF) |
| `VERIFACTU_SI_SOLO_VERI`, `VERIFACTU_SI_MULTI_OT`, `VERIFACTU_SI_IND_MULTI_OT` | No | Idem |
| **Admin panel (Clerk)** | | |
| `ADMIN_CLERK_USER_IDS` | No | `middleware.ts` + `lib/auth/admin.ts` — allowlist opcional `/admin` |
| **Partner / gestoría** | | |
| `PARTNER_CLERK_USER_IDS` | No | `lib/auth/partner.ts` — allowlist opcional `/partner` |
| **App / UI** | | |
| `DATABASE_URL` | No | Prisma (`lib/prisma.ts`) |
| `NODE_ENV` | Implícito en Vercel | Prisma logging, build |
| `NEXT_PUBLIC_BILLING_ENABLED` | Sí | `lib/billing/feature.ts` — UI billing (alinear con API `BILLING_ENABLED`) |
| `NEXT_PUBLIC_APP_URL` | Sí | `settings/billing/actions.ts` — URL absoluta de éxito Lemon Squeezy |
| `LEMONSQUEEZY_API_KEY` | No | `lib/lemonsqueezy/client.ts` — checkout Pro |
| `LEMONSQUEEZY_STORE_ID` | No | Lemon Squeezy store ID |
| `LEMONSQUEEZY_VARIANT_ID_PRO` | No | Variant ID del plan Pro (único self-serve MVP) |
| `LEMONSQUEEZY_WEBHOOK_SECRET` | No | `app/api/webhooks/lemonsqueezy` — firma HMAC |
| `LEMONSQUEEZY_TEST_MODE` | No | `true` en Preview/QA; omitir o `false` en Production |
| `NEXT_PUBLIC_TITULAR_RAZON_SOCIAL`, `NEXT_PUBLIC_TITULAR_NIF` | Sí | `app/Footer.tsx` — aviso legal |
| `INVOICE_COMPANY_NAME` | No | `invoices/[id]/pdf/route.ts` — fallback nombre en PDF |

\*El cliente HTTP con API key nunca se ejecuta en el browser; solo en servidor.

### Reglas de seguridad

- No uses `NEXT_PUBLIC_*` para `SIMPLEFACTU_ADMIN_KEY`, API keys de tenant ni `ADMIN_KEY` del API.
- `VERIFACTU_ENCRYPTION_KEY` del front **no** es `ENCRYPTION_KEY` del API (cifran datos distintos en BDs distintas).
- Tras cambiar una var en Vercel: **Redeploy** del deployment afectado (Preview o Production).

Catálogo del API (VPS): [`../simplefactu/AGENTS.md` §4](../simplefactu/AGENTS.md#4-configuración-del-entorno).

---

## Integración con simplefactu (BFF)

1. **`ensureVerifactuApiKey(userId)`** (`lib/verifactu/provision.ts`): si no hay fila o la clave devuelve 401 en el API, crea tenant `sf_<userId>` y API key vía `adminFetch` (`POST /admin/tenants`, `POST /admin/api-keys` con `BFF_KEY_SCOPES`), guarda la clave cifrada.
2. **`createSimplefactuClient`** (`lib/simplefactu/client.ts`): peticiones de usuario con `x-api-key` desde la clave desencriptada — send-invoice, jobs, verify-nif, certificado, etc.
3. **`adminFetch`** (`lib/simplefactu/admin-server.ts`): usa `SIMPLEFACTU_ADMIN_KEY` para el panel `/admin/*` del front (listados, métricas, reintentos, cadenas, …).
4. **Billing (Lemon Squeezy):** checkout Pro en `settings/billing/actions.ts` → Lemon Squeezy hosted checkout; webhook `POST /api/webhooks/lemonsqueezy` persiste `subscriptions` (Neon) y sincroniza `planId`/`status` al API vía `PATCH /admin/tenants/:id`. Enterprise: contacto ventas / asignación admin.
5. **Jobs async:** `POST /send-invoice` → 202 + `jobId`; polling `GET /jobs/:id` hasta estado terminal (ver `job-sync` y paneles de factura/admin).
6. **Partner (gestoría):** `ensurePartnerApiKey` → tenant `rp_<userId>` + scopes `partner:tenants:*`; `partnerFetch` llama a `/partner/*`. Primera provisión usa `adminFetch` (una vez); operación diaria sin `SIMPLEFACTU_ADMIN_KEY`.

Contrato e idempotencia: misma `x-idempotency-key` + mismo cuerpo → mismo resultado; encadenamiento y huellas según documentación del API. Partner: [`../simplefactu/docs/PARTNER_GESTORIA.md`](../simplefactu/docs/PARTNER_GESTORIA.md).

---

## Seguridad y roles

Tres roles UI derivados de Clerk (`publicMetadata.role` o allowlists):

| Rol | Asignación Clerk | Panel | Guard |
|-----|------------------|-------|-------|
| **Autónomo** (user) | Sin role (defecto) | `/invoices`, `/settings` | sesión Clerk |
| **Integrador B2B** (partner) | `role = "partner"` o `PARTNER_CLERK_USER_IDS` | `/partner` — Consola integrador | `requirePartner()` |
| **Operador plataforma** (admin) | `role = "admin"` o `ADMIN_CLERK_USER_IDS` | `/admin` — Operación plataforma | `requireAdmin()` |

Resolución unificada: `lib/auth/app-role.ts` → `resolveAppRole()` (admin > partner > user). La navegación (`AppNav`) muestra solo los enlaces correspondientes al rol del usuario.

- **Clerk:** rutas bajo `/invoices`, `/settings`, `/admin`, `/partner` exigen sesión (`middleware.ts`).
- **Secretos:** solo en Server Actions, Route Handlers y código servidor; el cliente nunca ve `SIMPLEFACTU_ADMIN_KEY` ni la API key en claro.

---

## Rutas y producto

- **`/invoices`:** gestión de facturas; envío Veri\*Factu y seguimiento de job en detalle.
- **`/invoices/new`:** alta; verificación NIF destinatario contra el API cuando procede.
- **`/settings/verifactu`:** certificado y metadatos emisor enlazados a `/me/certificate` del API (la app sube en servidor con JSON). Quien llame al **API directamente** puede usar también `multipart/form-data` en ese endpoint; ver [Autenticación](/docs/authentication) y la [referencia API](/docs/api-reference) (OpenAPI).
- **`/settings/billing`:** plan Pro vía Lemon Squeezy; Enterprise bajo presupuesto; estado en Neon `subscriptions` + `GET /me/plan`.
- **`/admin`:** operación plataforma — tenants, jobs, sistema (métricas / rate limit), auditoría, soporte/reintentos, etc. Solo operadores simplefactu (consume endpoints admin del API documentados en el `AGENTS.md` del backend).
- **`/partner`:** consola de integrador B2B — dashboard KPIs, listado y alta de autónomos, detalle (suspender, API key, certificado PFX, jobs). Ver [documentación de integrador](content/docs/gestoria.md).
- **`/invoices/records`:** histórico AEAT (`GET /me/invoice-records`) y export CSV.

---

## Desarrollo local

Datos siempre de **QA** (Neon Preview + Postgres del VPS), no SQLite/local aislado. Sincronizar: `cd ../simplefactu && ./scripts/sync-local-env-from-qa.sh` (o `pnpm env:sync-qa` en este repo).

| Modo | Cuándo | Front | API |
|------|--------|-------|-----|
| **A — `pnpm dev:qa`** | UI rápida; clientes prueban en `qa.simplefactu.com` | `.env.local` → `api.qa.simplefactu.com` | Desplegada en VPS (no arrancar local) |
| **B — `pnpm dev:stack`** | Probar cambios de API + front antes de subir | `.env.local.stack` → `localhost:3000` | `npm run tunnel:qa` + `npm run dev` en simplefactu |

Puerto Next: **3001** en ambos modos (API en 3000). El API local usa `ENABLE_AEAT_WORKER=false` para no competir con el worker del VPS; los jobs los procesa QA en el servidor.

---

## Base de datos y Prisma

- **Proveedor:** PostgreSQL (`schema.prisma`).
- **`UserVerifactuAccount`:** mapeo `userId` Clerk → `simplefactuTenantId` + `apiKeyEncrypted`.
- **`Subscription`:** Lemon Squeezy (`lsSubscriptionId`, `planId`, `customerPortalUrl`); webhook sincroniza al API.
- **`UserPartnerAccount`:** mapeo `userId` → `partnerTenantId` (`rp_*`) + `apiKeyEncrypted` (gestoría).
- **`Invoice`:** campos `aeat*` para job id, estado, CSV, QR, errores, anulación; `vnifVerifiedAt` en cuenta Verifactu.
- Comandos típicos: `pnpm prisma migrate dev` (desarrollo), `pnpm prisma:migrate:deploy` (CI/producción), `pnpm prisma db seed` si usas seed.

---

## Tests y scripts

- `pnpm test` — `test:money` + `test:payloads` + `test:csv` (scripts bajo `scripts/`).
- `pnpm typecheck` / `pnpm lint` — calidad antes de PR.
- API (hermano): `npm test` en simplefactu (~430 tests Jest).

---

## Despliegue

**CI antes de deploy:** GitHub Actions [`.github/workflows/ci.yml`](.github/workflows/ci.yml) ejecuta `pnpm check` (lint + typecheck + tests) y `next build` en cada push/PR a `develop`/`main`. En Vercel, `pnpm build` ejecuta antes `prebuild` → `pnpm check`. Conviene activar en Vercel **“Wait for GitHub Checks”** / required check `CI` en la rama.

| Paso | Acción |
|------|--------|
| 1 | Vercel: dominio Preview `qa.simplefactu.com` → rama `develop`; Production → `main` |
| 2 | Variables por entorno en Vercel (tabla [arriba](#por-entorno-valores-típicos)); backup en Bitwarden |
| 3 | `pnpm prisma migrate deploy` contra el `DATABASE_URL` de cada entorno Neon |
| 4 | API en VPS: `CORS_ORIGINS` incluye orígenes del front; `ADMIN_KEY` = `SIMPLEFACTU_ADMIN_KEY` del mismo entorno |
| 5 | Tras cambiar env en Vercel: redeploy; tras cambiar API en VPS: `docker compose up -d` o pipeline CI |

- Imagen Docker del front: ver `.env.example` → `Dockerfile` standalone.
- CI/CD del API: [`../simplefactu/AGENTS.md` §21](../simplefactu/AGENTS.md#21-producción-y-despliegue-api).

---

## Orquestación (`mack-ops`)
- Este repositorio es gestionado por `/Users/PaleMac/projects-p/mack-ops` (ver `AGENTS.md` del orquestador para flujo Trello, revisión *Evaluator-Optimizer* por `git diff` y reglas de ahorro de tokens).
