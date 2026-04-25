# AGENTS.md

This file applies to `apps/web` and its descendants. Follow this file before the repo root `AGENTS.md` when working in the web app.

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

## Web Context

- `apps/web` is a Next.js 16 App Router app.
- It uses React 19, shared UI from `@repo/ui`, shared schemas/constants from workspace packages, and Orval-generated API clients.
- Client-side forms here commonly use React Hook Form with `zodResolver` and shared Zod schemas.
- Prefer package-local commands from `apps/web/package.json` when the task is limited to the web app.

## Mandatory Next.js Rule

Before any Next.js work, find and read the relevant doc in `apps/web/node_modules/next/dist/docs/`.

- Do not assume Next.js docs are installed at the repo root.
- Treat the local Next.js docs as the source of truth for App Router, file conventions, metadata, caching, and async API behavior.

## Common Commands

- Dev server: `pnpm --filter web dev`
- Build: `pnpm --filter web build`
- Typecheck: `pnpm --filter web check-types`
- Lint: `pnpm --filter web lint`
- API client generation: `pnpm --filter web codegen`
- Direct Orval run: `pnpm --filter web orval`
- E2E tests: `pnpm --filter web test:e2e`
- E2E UI mode: `pnpm --filter web test:e2e:ui`
- Playwright browser install: `pnpm --filter web test:e2e:install`

## Skill Routing

### Primary skills

- `frontend-conventions`: default starting point for `apps/web` file placement, route colocation, shared constants, generated API usage, and feature/domain boundaries
- `next-best-practices`: default starting point for Next.js/App Router behavior
- `shadcn`: default for shadcn/ui component work and composition
- `tailwind-css-patterns`: default for routine Tailwind styling and layout work

### Use when the task clearly calls for it

- `frontend-design`: net-new page/component direction, redesigns, polished visual work
- `playwright-best-practices`: Playwright E2E/component/API test authoring, flaky test fixes, fixture/POM design, network/auth mocking, and Playwright config or CI work
- `react-hook-form`: client-side form state, `useForm`, `useWatch`, `Controller`, `FormProvider`, `useFieldArray`, or controlled-component wiring
- `zod`: `zodResolver` schemas, `safeParse`/`parse`, route/search param validation, env parsing, or local/shared schema composition
- `next-cache-components`: `use cache`, `cacheLife`, `cacheTag`, `updateTag`, PPR, Cache Components behavior
- `accessibility`: WCAG, keyboard, semantics, screen-reader work
- `vercel-react-best-practices`: performance and rendering refinements
- `vercel-composition-patterns`: reusable component API design
- `tailwind-v4-shadcn`: Tailwind v4 + shadcn theme/CSS variable issues
- `next-upgrade`: framework upgrades and codemods

## Notes

- If backend contract changes affect generated clients, regenerate web API code.
- Keep route-specific UI/data/helpers colocated in `app/<route>/_components` and `app/<route>/_utils`; reserve `src/lib` for genuinely cross-cutting primitives.
- Start with `playwright-best-practices` for frontend browser test work, then add `next-best-practices` when the assertions depend on App Router, caching, metadata, or other Next.js runtime behavior.
- Pair `react-hook-form` with `zod` when a web form is validated with `zodResolver`.
- Use the root `AGENTS.md` only for repo-wide rules and the full skill catalog.
