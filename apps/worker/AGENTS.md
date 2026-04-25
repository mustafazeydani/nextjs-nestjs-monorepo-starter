# AGENTS.md

This file applies to `apps/worker` and its descendants. Follow this file before the repo root `AGENTS.md` when working in the worker.

## Worker Context

- `apps/worker` is a Node.js worker app, not a NestJS service.
- It handles BullMQ queue processors for email and file processing.
- The worker touches Redis, S3, nodemailer, shared queue config, mail templates, and Prisma-backed records.

## Common Commands

- Build: `pnpm --filter worker build`

## Skill Routing

### Primary skill

- `nodejs-backend-patterns`: default starting point for queue processors, email/file workflows, and non-Nest backend implementation

### Secondary skills

- `prisma-client-api`: when worker code needs Prisma query/transaction guidance
- `zod`: env/runtime validation, payload parsing, and Zod boundary validation in the worker
- `typescript-advanced-types`: only for genuinely complex type-level work

### Do not default to

- `backend-conventions`: backend API conventions are not the default here
- `nestjs-best-practices`: the worker is not a Nest app
- `next-best-practices`: not relevant in the worker

## Notes

- Use the root `AGENTS.md` for repo-wide rules and the full skill catalog.
