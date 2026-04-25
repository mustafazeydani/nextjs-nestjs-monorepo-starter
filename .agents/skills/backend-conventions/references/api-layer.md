# API Layer Patterns

Use this reference when editing controllers, DTOs, route metadata, or response envelopes in `apps/backend/src/api/`.

## Feature Layout

- Keep feature folders split into `<feature>.module.ts`, `<feature>.controller.ts`, `<feature>.service.ts`, and `<feature>.dto.ts`.
- Add supporting services next to the feature when the logic is feature-specific, for example `get-adverts.service.ts` or `company-profile-cache.service.ts`.
- Wire shared dependencies through modules, for example `PrismaModule`, `PathsModule`, `CacheModule`, or another feature module export.

## DTO Conventions

- Build DTO classes with `createZodDto(...)`; do not hand-write validation classes.
- Source shared body/query schemas from `@repo/schemas` when the same shape is used across apps or packages.
- Keep backend-only response shapes in backend DTO files by composing common backend schemas such as:
  - `apiBaseResponseSchema`
  - `offsetPaginationSchema`
  - `seoMetadataSchema`
  - `breadcrumbListSchema`
  - feature schemas under `apps/backend/src/common/schemas/common/`
- Use `codec: true` on query DTOs when the schema depends on coercion or codecs. Current examples include consts queries and adverts queries.
- Use param DTOs when params need shaping or transforms. The adverts path DTO currently decodes slash-delimited slug segments inside the DTO.

## Controller Conventions

- Keep controllers thin:
  - accept DTOs with `@Body()`, `@Param()`, and `@Query()`
  - inject `@Req()` only when auth context is needed
  - inject `@I18nLang()` when the response includes localized names, slugs, SEO, or translated paths
  - delegate domain logic to services
  - wrap the service result with a response builder
- Prefer the custom route decorators:
  - `ApiPublic(...)` for unauthenticated endpoints
  - `ApiAuth(...)` for authenticated endpoints
  - `ApiOptionalAuth(...)` for public endpoints with optional viewer context
- Use `RequireAccountType(...)` when the route is restricted by account type.

## Response Builders

- Use `buildResponse(...)` for non-paginated endpoints. Pass the DTO class plus `{ data, message, status? }`.
- Use `buildOffsetPaginatedResponse(...)` for offset-paginated endpoints. Pass:
  - the item DTO
  - `data`
  - `totalRecords`
  - `options` when pagination/query input should drive the response pagination block
  - `message`
- Use `.withExtra(...)` on paginated builders when the endpoint needs extra data alongside `items` and `pagination`. The current adverts listing uses this for SEO, breadcrumbs, redirect data, and preloaded filter queries.

## Swagger And Auth Metadata

- Let `ApiPublic`, `ApiAuth`, and `ApiOptionalAuth` handle the common Swagger response metadata and error response DTOs.
- Use the decorator `type` argument as the main response DTO and `extraDataType` when paginated extras need to appear in the schema.
- Keep manual Swagger annotations only for cases the shared decorators do not cover, such as multipart upload request bodies.

## Multipart Upload Routes

- File upload controllers currently use:
  - `@ApiAuth(...)`
  - `@ApiBody(...)` with a binary file schema
  - `@ApiConsumes("multipart/form-data")`
  - `@UseInterceptors(FileUploadInterceptor(...))`
- Validate that files are present in the controller, then hand off to `FileService`.
- Return uploads through `buildResponse(...)` using the existing file DTOs.

## Representative Patterns

- `adverts.controller.ts`: optional auth listing route, paginated response extras, localized public slug route, multi-step mutation routes.
- `companies.controller.ts`: split public company payload from authenticated viewer-state routes.
- `consts.controller.ts`: consistent paginated reference-data endpoints.
- `file.controller.ts`: authenticated multipart upload routes with interceptor-driven file extraction.
