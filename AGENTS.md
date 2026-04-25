# AGENTS.md

## Project Overview

- This repository is a PNPM + Turborepo monorepo.
- Main apps:
  - `apps/web`: Next.js 16 App Router frontend
  - `apps/backend`: NestJS 11 + Fastify API
  - `apps/worker`: BullMQ worker for email and file processing
- Main shared packages:
  - `packages/ui`: shared React UI components and styles
  - `packages/prisma`: Prisma schema, migrations, generators, and seeders
  - `packages/schemas`: shared Zod domain schemas
  - `packages/constants`, `packages/i18n`, `packages/queue-config`, `packages/mail-templates`, `packages/typescript-config`, `packages/jest-config`
- Formatting and linting use Biome with double quotes and 2-space indentation.
- TypeScript, Next.js, NestJS, Prisma, Better Auth, Tailwind v4, and Turborepo are the core stack pieces.

## Core Commands

Run package-local scripts when you are working in a single subtree. Use root commands when the task spans multiple apps or packages.

### Repo-wide

- Install deps: `pnpm install`
- Start all dev tasks: `pnpm dev`
- Build all packages/apps: `pnpm build`
- Run tests: `pnpm test`
- Run e2e tests: `pnpm test:e2e`
- Run type checks: `pnpm check-types`
- Run lint: `pnpm lint`
- Run full repo check flow: `pnpm check`

### Common targeted commands

- Web dev: `pnpm --filter web dev`
- Web typecheck: `pnpm --filter web check-types`
- Web codegen: `pnpm --filter web codegen`
- Web E2E tests: `pnpm --filter web test:e2e`
- Web E2E UI: `pnpm --filter web test:e2e:ui`
- Web Playwright browser install: `pnpm --filter web test:e2e:install`
- Backend dev: `pnpm --filter backend dev`
- Backend typecheck: `pnpm --filter backend check-types`
- Backend tests: `pnpm --filter backend test`
- Worker build: `pnpm --filter worker build`
- Prisma generate: `pnpm db:generate`
- Prisma migrate: `pnpm db:migrate`
- Prisma seed: `pnpm db:seed`
- Orval generation: `pnpm orval`

## Global Agent Rules

- Prefer the nearest `AGENTS.md` in the directory tree. Nested files intentionally override and narrow the root guidance.
- Keep changes scoped to the app or package you are touching. Do not apply repo-wide refactors unless the task clearly requires them.
- Use `.agents/skills` as the project-local skill catalog. Treat those skills as the source of truth for repo-specific routing. `CLAUDE.md` is useful as a supplementary skill inventory, but it should not override the nearest `AGENTS.md`.
- Do not blindly activate overlapping skills. Pick one primary skill first, then add a secondary skill only if the task genuinely crosses domains.
- Repo-specific skills beat generic community skills. Framework-specific skills beat language-general skills.
- Setup and migration skills are for setup, provisioning, upgrades, or migrations only, not routine feature work.
- Quality-focused skills should be used when the user asks for them or when they are clearly part of the acceptance criteria.
- Do not assume framework docs live at the repo root. The web app carries its own local Next.js docs under `apps/web/node_modules/next/dist/docs/`.
- Run the most relevant checks for the touched area before finishing:
  - web: typecheck, build, or codegen as needed
  - backend: typecheck and focused tests
  - prisma: generate/migrate/seed flows as needed

## Skill Selection Policy

Use this precedence order when multiple skills seem relevant:

1. Repo-specific over generic
2. Framework-specific over language-general
3. Task-specific over broad best-practice/reference skills
4. One primary skill first, then minimal secondary skills

Examples:

- Backend endpoint work: start with the repo-specific backend skill, then add auth or Prisma guidance only if the task actually touches those concerns.
- Web page or layout work: start with `frontend-conventions`, then add the primary Next.js or UI skill, plus design, quality, or performance skills only if the task clearly requires them.
- Frontend E2E or Playwright test work: start with `playwright-best-practices`, then add `next-best-practices` when App Router behavior or Next.js-specific rendering/caching details matter.
- Client-side form work: start with `react-hook-form`, then add `zod` if the form uses `zodResolver` or shared Zod schemas, plus UI skills only if component styling or composition is part of the task.
- Shared schema or validation work: start with `zod`, then add `backend-conventions` when schema ownership, DTO placement, or NestJS response contracts matter.
- Worker work: start with the worker-oriented Node backend skill, not NestJS or Next.js guidance.
- Prisma schema or migration work: start with the Prisma command/schema skill, then add provider or provisioning guidance only when setup is part of the task.

## Skill Routing Matrix

### Repo-specific

- `backend-conventions`
  - Use when: working in `apps/backend`, or when shared schemas/Prisma changes must follow this repo's NestJS DTO, response, cache, and module patterns.
  - Prefer over: `nestjs-best-practices`, `nodejs-backend-patterns`
  - Do not use for: generic Node worker logic or plain frontend work

- `turborepo`
  - Use when: editing `turbo.json`, workspace scripts, package boundaries, task pipelines, caching, filters, or monorepo package creation.
  - Prefer over: generic package-management advice
  - Do not use for: normal feature work inside one app unless the task is about the monorepo itself

### Web and UI

- `frontend-conventions`
  - Use when: adding, moving, or refactoring `apps/web` pages, route components, route `_utils`, domain utilities, public/protected frontend features, generated API usage, metadata, or frontend file placement.
  - Prefer over: generic frontend structure advice; pair with `next-best-practices` for App Router runtime behavior.
  - Do not use for: backend-only, worker-only, or package-only work outside frontend integration points

- `next-best-practices`
  - Use when: implementing or reviewing Next.js App Router behavior, RSC boundaries, metadata, route handlers, async params/searchParams, and general `apps/web` patterns.
  - Prefer over: `vercel-react-best-practices`, `frontend-design`
  - Do not use for: backend-only or worker-only work

- `next-cache-components`
  - Use when: the task involves `use cache`, `cacheLife`, `cacheTag`, `updateTag`, PPR, or Cache Components behavior.
  - Prefer over: generic Next.js caching advice
  - Do not use for: normal data fetching that does not touch Cache Components

- `next-upgrade`
  - Use when: upgrading Next.js, applying codemods, or following version migration guides.
  - Prefer over: `next-best-practices`
  - Do not use for: routine feature implementation on the current version

- `frontend-design`
  - Use when: creating new visual direction, redesigning pages/components, or making UI intentionally polished and high-design.
  - Prefer over: generic styling advice when the task is explicitly design-heavy
  - Do not use for: routine bug fixes, small alignment fixes, or purely structural refactors

- `shadcn`
  - Use when: touching shadcn/ui components, `components.json`, component composition around shadcn primitives, or shadcn-specific patterns in `packages/ui` or `apps/web`.
  - Prefer over: `tailwind-css-patterns` for component-library structure
  - Do not use for: backend or database work

- `tailwind-css-patterns`
  - Use when: doing routine Tailwind utility/layout/styling work.
  - Prefer over: `frontend-design` for everyday styling implementation
  - Do not use for: shadcn setup/theming issues unique to Tailwind v4

- `tailwind-v4-shadcn`
  - Use when: debugging Tailwind v4 + shadcn CSS variables, theme setup, dark mode plumbing, or v4 integration issues.
  - Prefer over: `tailwind-css-patterns` for Tailwind v4 setup/theming problems
  - Do not use for: ordinary class-level styling changes

- `vercel-react-best-practices`
  - Use when: optimizing React/Next rendering, bundle behavior, performance, or reviewing component patterns for performance risks.
  - Prefer over: broad React advice
  - Do not use for: general visual design or backend work

- `vercel-composition-patterns`
  - Use when: designing or refactoring reusable component APIs, compound components, render props, or composition-heavy abstractions.
  - Prefer over: generic component advice for API-shape decisions
  - Do not use for: simple page styling or non-component backend tasks

- `accessibility`
  - Use when: improving WCAG compliance, semantics, keyboard support, focus states, screen-reader behavior, or a11y audits.
  - Prefer over: generic UI review
  - Do not use for: purely visual redesign work unless accessibility is part of the deliverable

- `playwright-best-practices`
  - Use when: writing or refactoring Playwright tests in `apps/web`, fixing flaky browser tests, setting up Playwright fixtures/Page Objects/config, mocking auth or network flows, or configuring Playwright CI/reporting/projects.
  - Prefer over: generic testing advice or general frontend skills when the primary task is the Playwright test suite itself
  - Do not use for: routine frontend feature work without Playwright changes, backend-only test work, or one-off MCP browser checks that do not create or maintain Playwright test code

### Forms and Validation

- `react-hook-form`
  - Use when: building or reviewing client-side forms with `useForm`, `useWatch`, `useController`, `Controller`, `FormProvider`, or `useFieldArray`, especially in `apps/web`.
  - Prefer over: generic React or UI advice when the task is specifically about React Hook Form state, subscriptions, or controlled-component wiring
  - Do not use for: React 19 Server Actions, purely server-handled forms, or schema design by itself

- `zod`
  - Use when: authoring or reviewing `z.object` schemas, `safeParse`/`parse`, `z.infer`, coercion, refinements, env validation, or shared schema composition across apps and packages.
  - Prefer over: generic validation or TypeScript advice when the task is specifically about Zod schema behavior
  - Do not use for: React Hook Form wiring by itself or codegen/provisioning tasks that are better owned by Prisma or Orval workflows

### Backend and Auth

- `nestjs-best-practices`
  - Use when: reviewing or refining NestJS architecture, DI, security, performance, or generic NestJS patterns after repo conventions are already accounted for.
  - Prefer over: `nodejs-backend-patterns` for Nest-specific architectural guidance
  - Do not use for: repo-specific backend work instead of `backend-conventions`

- `nodejs-backend-patterns`
  - Use when: working in `apps/worker`, building non-Nest backend flows, queue processors, or general Node/Fastify/Express service patterns.
  - Prefer over: `nodejs-best-practices` when concrete backend implementation patterns are needed
  - Do not use for: routine NestJS API work in `apps/backend`

- `nodejs-best-practices`
  - Use when: making broader Node.js design decisions and neither a repo-specific nor framework-specific skill is a better fit.
  - Prefer over: ad hoc Node guidance
  - Do not use for: tasks already clearly owned by `backend-conventions`, `nestjs-best-practices`, or `nodejs-backend-patterns`

- `better-auth-best-practices`
  - Use when: configuring Better Auth core setup, adapters, sessions, base config, plugins, or auth.ts-level integration.
  - Prefer over: generic auth advice
  - Do not use for: email/password-only or 2FA-only work when a narrower Better Auth skill fits better

- `email-and-password-best-practices`
  - Use when: implementing sign-in, sign-up, email verification, forgot/reset password, or credential security flows with Better Auth.
  - Prefer over: `better-auth-best-practices` when the task is specifically credential-flow work
  - Do not use for: org/RBAC or 2FA plugin work

- `organization-best-practices`
  - Use when: implementing Better Auth organizations, teams, invitations, member roles, or RBAC.
  - Prefer over: `better-auth-best-practices` when org features are the focus
  - Do not use for: basic login/session work

- `two-factor-authentication-best-practices`
  - Use when: implementing Better Auth MFA, TOTP, OTP delivery, backup codes, trusted devices, or 2FA sign-in flows.
  - Prefer over: `better-auth-best-practices` when 2FA is the core task
  - Do not use for: general auth config without MFA requirements

### Prisma and Data

- `prisma-client-api`
  - Use when: writing Prisma queries, relations, transactions, filters, `$transaction`, or client-side query usage in code.
  - Prefer over: `prisma-cli` for code-level query work
  - Do not use for: migration/provisioning command selection when no query code is involved

- `prisma-cli`
  - Use when: running or choosing Prisma commands such as generate, migrate, reset, seed, db pull/push, or studio.
  - Prefer over: `prisma-client-api` for CLI workflows
  - Do not use for: application query logic

- `prisma-database-setup`
  - Use when: changing database providers, connection strategy, or foundational Prisma database setup.
  - Prefer over: `prisma-cli` when provider/setup decisions are the main task
  - Do not use for: everyday schema edits or migrations in the current setup

- `prisma-postgres`
  - Use when: the task explicitly involves managed Prisma Postgres product setup or provisioning workflows.
  - Prefer over: `prisma-database-setup` only when Prisma Postgres product specifics matter
  - Do not use for: standard local PostgreSQL usage in this repo unless Prisma Postgres is explicitly involved

### TypeScript

- `typescript-advanced-types`
  - Use when: implementing complex generic utilities, conditional types, mapped types, template-literal types, or difficult type-level abstractions.
  - Prefer over: broad TS advice for advanced type-system work
  - Do not use for: ordinary interface/type alias edits

## Nested AGENTS.md Files

This repo should keep narrower `AGENTS.md` files in the main specialization zones:

- `apps/web`
- `apps/backend`
- `apps/worker`
- `packages/ui`
- `packages/prisma`
- `packages/schemas`

When editing inside one of those trees, follow the nearest file first and use this root file only for shared repo rules and the full skill catalog.
