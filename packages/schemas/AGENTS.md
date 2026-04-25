# AGENTS.md

This file applies to `packages/schemas` and its descendants. Follow this file before the repo root `AGENTS.md` when working in the shared schema package.

## Schemas Package Context

- `packages/schemas` contains shared Zod domain schemas and related shared types.
- This package is the right home for request and domain shapes reused across apps and packages.
- Backend-only response fragments and app-specific DTO wrappers should usually stay outside this package unless reuse is intentional and real.

## Common Commands

- Build: `pnpm --filter @repo/schemas build`
- Dev/watch build: `pnpm --filter @repo/schemas dev`

## Skill Routing

### Primary skills

- `backend-conventions`: default for schema ownership, shared-vs-backend-only placement, and alignment with repo backend contracts
- `zod`: default for Zod schema design, parsing strategy, inference, composition, coercion, and error-shape decisions

### Secondary skill

- `typescript-advanced-types`: only when the task genuinely needs advanced generic or type-level patterns

## Notes

- Keep schemas domain-focused and reusable across apps.
- Use the root `AGENTS.md` for repo-wide rules and the full skill catalog.
