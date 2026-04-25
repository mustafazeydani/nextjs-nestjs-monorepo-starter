# AGENTS.md

This file applies to `apps/backend` and its descendants. Follow this file before the repo root `AGENTS.md` when working in the backend API.

## Backend Context

- `apps/backend` is a NestJS 11 + Fastify app.
- It uses `nestjs-zod`, Prisma, Better Auth, i18n, BullMQ, and custom response/decorator helpers.
- Prefer package-local commands from `apps/backend/package.json` when the task stays inside the backend.

## Common Commands

- Dev server: `pnpm --filter backend dev`
- Build: `pnpm --filter backend build`
- Typecheck: `pnpm --filter backend check-types`
- Tests: `pnpm --filter backend test`
- E2E tests: `pnpm --filter backend test:e2e`
- Backend codegen: `pnpm --filter backend codegen`

## Skill Routing

### Primary skill

- `backend-conventions`: default starting point for controllers, services, DTOs, schemas, response wrappers, SEO payloads, caching, and repo-specific backend structure

### Secondary skills

- `better-auth-best-practices`: Better Auth base setup, adapters, sessions, plugin wiring
- `email-and-password-best-practices`: sign-in, sign-up, verification, reset-password flows
- `organization-best-practices`: Better Auth org/team/RBAC work
- `two-factor-authentication-best-practices`: Better Auth 2FA/MFA work
- `nestjs-best-practices`: generic Nest architecture/review guidance after repo conventions are accounted for
- `zod`: `createZodDto`, schema composition, `safeParse`/`parse`, env validation, and other Zod-specific validation choices after repo structure is chosen
- `prisma-client-api`: Prisma query and transaction details inside backend code
- `prisma-cli`: migrations, generate, seed, studio, and other Prisma commands

### Fallback only

- `nodejs-backend-patterns`: use only for non-Nest cross-cutting backend logic or worker-like Node patterns that do not fit the repo's Nest conventions

## Notes

- Start with `backend-conventions` first, not generic NestJS or Node skills.
- Use the root `AGENTS.md` for repo-wide rules and the full skill catalog.
