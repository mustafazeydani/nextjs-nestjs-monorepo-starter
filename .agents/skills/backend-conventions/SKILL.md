---
name: backend-conventions
description: Follow this repo's NestJS backend conventions. Use when adding or updating backend modules, controllers, services, DTOs, Zod schemas, Prisma queries and mappers, custom API response wrappers, i18n-aware endpoints, SEO/path helpers, cache services, onboarding/auth flows, file upload endpoints, or related backend tests in apps/backend.
---

# Backend Conventions

Mirror the existing backend patterns in `apps/backend` instead of introducing one-off structures.

## Start Here

1. Inspect the nearest feature under `apps/backend/src/api/` and copy its module, controller, service, and dto split.
2. Keep shared request/domain validation in `packages/schemas/src/domains/` and backend-only response fragments in `apps/backend/src/common/schemas/`.
3. Reuse existing helpers for auth decorators, response envelopes, SEO, paths, caching, and uploads before adding abstractions.

## Workflow

1. Pick the closest feature module and match its route shape, DTO naming, and dependency wiring.
2. Decide schema ownership:
   - Use `@repo/schemas` for shared request or domain shapes.
   - Use backend common schemas for backend-only response fragments, SEO payloads, pagination extras, and rich snippets.
3. Build DTOs with `createZodDto(...)`; use `codec: true` for query DTOs that need coercion or transforms.
4. Keep controllers thin: parse params/body/query, inject `@I18nLang()` when localized data is returned, call the service, then wrap output with `buildResponse(...)` or `buildOffsetPaginatedResponse(...)`.
5. Keep services responsible for Prisma access, authorization checks, translation-aware selects, response mapping, SEO assembly, and cache invalidation.
6. Use `PathsService` when public endpoints need canonical URLs, hreflang links, or translated route generation.
7. Cache only public viewer-independent payloads, and keep viewer state such as follow/report/bookmark flags in separate uncached endpoints.

## Key Rules

- Use `ApiPublic`, `ApiAuth`, or `ApiOptionalAuth` instead of raw Swagger decorator stacks.
- Keep paginated endpoints on `buildOffsetPaginatedResponse(...)`; attach SEO or other extras with `.withExtra(...)` when the route already follows that pattern.
- Flatten localized relations in services by selecting translation rows with `where: { locale }`, `take: 1`, then mapping `translations[0]` into `{ id, name, slug, ... }` objects.
- Prefer dedicated cache services such as `CompanyProfileCacheService` over ad hoc cache key usage inside feature services.
- Invalidate public caches after public-facing company, address, advert, or count changes.
- Keep upload endpoints aligned with the queue-backed `FileService` flow rather than committing files directly in controllers.

## Load These References When Needed

- Read `references/api-layer.md` when shaping DTOs, controllers, response envelopes, auth decorators, Swagger metadata, pagination, or multipart upload routes.
- Read `references/service-layer.md` when shaping Prisma queries, translation mapping, SEO/path generation, cache invalidation, onboarding/auth updates, or file-processing flows.

## Verification

- Run `python C:/Users/musta/.codex/skills/.system/skill-creator/scripts/quick_validate.py .agents/skills/backend-conventions`.
- When the skill changes, regenerate `agents/openai.yaml` if the SKILL metadata or interface copy changed.
- After using the skill for backend contract work, run focused checks such as `pnpm --filter backend check-types`, relevant Jest specs, and `pnpm --filter web codegen` if the OpenAPI surface changed.
