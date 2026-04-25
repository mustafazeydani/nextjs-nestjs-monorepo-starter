# AGENTS.md

This file applies to `packages/prisma` and its descendants. Follow this file before the repo root `AGENTS.md` when working in the Prisma package.

## Prisma Package Context

- `packages/prisma` owns the Prisma schema, migrations, generators, config, and seeders.
- Schema and seeder changes here affect backend contracts and generated types across the repo.
- Prefer package-local Prisma commands or the root `db:*` wrappers when working in this package.

## Common Commands

- Generate client: `pnpm --filter @repo/prisma run prisma:generate`
- New migration: `pnpm --filter @repo/prisma run prisma:new`
- Migrate dev: `pnpm --filter @repo/prisma run prisma:migrate`
- Deploy migrations: `pnpm --filter @repo/prisma run prisma:deploy`
- Reset database: `pnpm --filter @repo/prisma run prisma:reset`
- Seed database: `pnpm --filter @repo/prisma run prisma:seed`
- Studio: `pnpm --filter @repo/prisma run prisma:studio`

## Skill Routing

### Primary skills

- `prisma-cli`: default for Prisma commands, migrations, generate, reset, seed, and studio flows
- `prisma-client-api`: default for Prisma client/query semantics and data-access patterns

### Conditional skills

- `prisma-database-setup`: provider, connection, or foundational DB setup changes
- `prisma-postgres`: only when managed Prisma Postgres product/provisioning is explicitly involved
- `zod`: when generator output, env parsing, or schema-derived Zod validation concerns are part of the Prisma task
- `backend-conventions`: when schema or seeder changes must align with backend contract, response, or repo-specific seed conventions

## Notes

- Regenerate Prisma artifacts after schema changes.
- Use the root `AGENTS.md` for repo-wide rules and the full skill catalog.
