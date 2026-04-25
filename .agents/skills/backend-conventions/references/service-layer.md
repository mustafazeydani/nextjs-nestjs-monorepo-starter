# Service Layer Patterns

Use this reference when editing backend services, Prisma queries, cache flows, SEO helpers, or auth/onboarding side effects.

## Prisma Access

- Inject `PrismaService` and call `this.prismaService.getClient()` inside services.
- Cache the client in a property only when the feature repeatedly reuses it and the surrounding code already follows that style, as in `ConstsService`.
- Keep feature-specific reads and writes in feature services; do not move domain logic into controllers.

## Translation-Aware Queries And Mapping

- Query translation tables or translated relations with:
  - `where: { locale }`
  - `take: 1` when only one localized row is needed
- Flatten localized relations in the service layer by mapping `translations[0]` into stable response objects.
- Repeat the same flat shape consistently across features, for example:
  - `{ id, name, slug }`
  - `{ id, countryId, name, slug }`
  - `{ id, cityId, name, slug }`
- Convert `Date` values to ISO strings before returning them from services.

## Public Payload Assembly

- Build public detail payloads in services, not controllers.
- Public detail endpoints commonly return:
  - the main entity payload
  - `seo.meta`
  - structured data schemas
  - breadcrumbs
- Use helpers in `apps/backend/src/common/helpers/seo.ts` and schemas in `apps/backend/src/common/schemas/common/rich-snippets.schemas.ts` for JSON-LD output.
- Use `PathsService` plus translated `web_paths` entries when generating canonical URLs and language alternates.

## Public Vs Viewer-Specific Data

- Cache only public viewer-independent payloads.
- Keep viewer-specific state such as follow/report state, bookmarks, or request-user-specific flags out of cached public responses.
- Prefer separate endpoints for viewer state, as the company module does with `getCompanyBySlug` and `getCompanyViewerState`.

## Cache Conventions

- Hide cache keys behind dedicated feature cache services when a feature has reusable cache behavior, for example `CompanyProfileCacheService`.
- Use `CacheService` and `CacheKey` through those helper services rather than building feature cache strings inline.
- Invalidate public caches after any mutation that can change public company or advert pages, including:
  - company profile edits
  - company address create/update/delete
  - advert create/update/publish
  - follow counts or other public counters

## Auth And Onboarding Side Effects

- Keep onboarding step progression and authorization checks in services.
- Use helper methods inside the service for repeated progression rules, such as step reachability or next-step state.
- Persist Better Auth session/user changes through `BetterAuthService.updateUser(...)` when onboarding changes session-backed user fields.
- Invalidate public company caches after onboarding mutations that change public company data.

## Upload Lifecycle

- Keep the upload flow queue-backed:
  - controller accepts multipart input
  - `FileService` uploads temp files to S3
  - create an `Upload` record
  - queue image processing
  - feature service validates `uploadId` ownership before committing it
  - queue cleanup for replaced uploads
- Do not commit raw uploaded files directly in controllers.

## Query Shape And Control Flow

- Prefer `Promise.all(...)` or Prisma transactions when fetching independent data in parallel.
- Keep authorization and existence checks explicit with Nest exceptions such as `NotFoundException`, `ForbiddenException`, or `ConflictException`.
- Use private service helpers for repeated logic like:
  - step validation
  - active advert filters
  - SEO builders
  - public entity mappers
  - company interaction guards

## Representative Patterns

- `adverts.service.ts`: translation mapping, SEO assembly, multi-step workflow validation, public cache invalidation.
- `companies.service.ts`: cached public profile builder, separate viewer-state endpoints, public SEO payloads, related-entity aggregation.
- `company-addresses.service.ts`: ownership checks, localized mapping, cache invalidation after CRUD.
- `onboarding.service.ts`: Better Auth updates, step progression helpers, upload validation, cache invalidation.
- `file.service.ts`: temp upload records, queue orchestration, upload ownership validation, cleanup jobs.
