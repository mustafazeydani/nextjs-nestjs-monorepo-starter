import { apiErrorSchema } from "@repo/schemas";
import z from "zod";

export const errorSchema = apiErrorSchema.extend({
  // not exposed in swagger, but present at runtime
  stack: z.string().optional(),
  trace: z.unknown().optional(),
});
