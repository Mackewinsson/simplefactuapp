/** Paths crawlers may index (public marketing / docs). */
export const MARKETING_ALLOW = [
  "/",
  "/blog",
  "/docs",
  "/legal/",
  "/integraciones",
  "/herramientas",
  "/llms.txt",
  "/api/openapi.json",
] as const;

/** App, auth and API routes — not for search or AI training crawls. */
export const PRIVATE_DISALLOW = [
  "/invoices",
  "/invoices/",
  "/admin",
  "/admin/",
  "/settings",
  "/settings/",
  "/customers",
  "/customers/",
  "/products",
  "/products/",
  "/dashboard",
  "/dashboard/",
  "/partner",
  "/partner/",
  "/onboarding",
  "/welcome",
  "/welcome/",
  "/sign-in",
  "/sign-up",
  "/admin-access-denied",
  "/partner-access-denied",
  "/api/",
] as const;

/** Explicit AI / LLM crawlers (AEO). Same allow/disallow as the default rule. */
export const AI_CRAWLER_USER_AGENTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "Google-Extended",
] as const;