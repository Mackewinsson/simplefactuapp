# AGENTS.md — SimpleFactu App

App web SaaS de facturación con envío **Veri\*Factu (AEAT)** (Next.js 15, TypeScript, Prisma, PostgreSQL Neon, Clerk, LemonSqueezy).

## Verificación obligatoria (usar `pnpm`)
- **Validación completa:** `pnpm run check` (ejecuta `next lint`, `tsc --noEmit` y la suite `tsx scripts/test-*.ts`).
- **Build:** `pnpm run build` (ejecuta `prebuild` -> `check` automáticamente).
- **Tests focalizados:** `pnpm run test:money`, `pnpm run test:payloads`, `pnpm run test:crypto`, `pnpm run test:billing`, etc. (ver `package.json`).

## Guardrails críticos
1. **No descartes cambios previos sin revisar:** si hay archivos modificados (p. ej. `.gitignore`), respétalos.
2. **Veri\*Factu y dinero:** cualquier cambio en cálculo de importes, hash/crypto o payloads AEAT debe pasar `test:money`, `test:payloads`, `test:crypto` y `test:validation`.
3. **Base de datos (Prisma + Neon):** nunca ejecutes `prisma migrate deploy` contra producción sin confirmación explícita del operador.
4. **Branding:** el nombre visible en UI se controla desde `lib/branding.ts` (`APP_DISPLAY_NAME`).
