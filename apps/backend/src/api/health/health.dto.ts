import { createZodDto } from "nestjs-zod";
import z from "zod";
import { Environment } from "@/constants/app.constants";

export const healthDependencyCheckSchema = z.object({
  status: z.enum(["up", "down"]),
  latencyMs: z.number().nonnegative(),
  message: z.string().optional(),
});

export const healthResponseDataSchema = z.object({
  status: z.enum(["ok", "error"]),
  app: z.object({
    name: z.string(),
    environment: z.enum(Environment),
    uptimeSeconds: z.number().nonnegative(),
  }),
  checks: z.object({
    database: healthDependencyCheckSchema,
    redis: healthDependencyCheckSchema,
  }),
});

export class HealthResponseDataDto extends createZodDto(
  healthResponseDataSchema,
) {}
