# AGENTS.md

This file applies to `packages/ui` and its descendants. Follow this file before the repo root `AGENTS.md` when working in the shared UI package.

## UI Package Context

- `packages/ui` is the shared React UI library for the monorepo.
- It contains shadcn-style components, Tailwind v4 styling, shared globals, hooks, and editor/component primitives.
- Changes here affect multiple consumers, so keep APIs stable and avoid app-specific assumptions.

## Common Commands

- Build: `pnpm --filter @repo/ui build`
- Dev/watch build: `pnpm --filter @repo/ui dev`
- Typecheck: `pnpm --filter @repo/ui check-types`

## Skill Routing

### Primary skills

- `shadcn`: default for component structure, composition, and shadcn-specific patterns
- `tailwind-css-patterns`: default for routine utility/layout/styling work

### Use when the task clearly calls for it

- `frontend-design`: new component visual direction or net-new polished design work
- `react-hook-form`: when shared inputs, selects, or field primitives must integrate cleanly with `Controller`, `useController`, or form-driven consumer state
- `accessibility`: semantic behavior, keyboard support, focus management, input semantics
- `tailwind-v4-shadcn`: Tailwind v4 + shadcn theme or CSS variable issues
- `vercel-composition-patterns`: reusable component API design

## Notes

- Keep shared components generic enough for both `apps/web` and future consumers.
- Use the root `AGENTS.md` for repo-wide rules and the full skill catalog.
