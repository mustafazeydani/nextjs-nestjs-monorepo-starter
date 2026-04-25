import z from "zod";

export const apiBaseResponseSchema = z.object({
  success: z.boolean().default(true),
  message: z.string().optional(),
  timestamp: z.string(),
  status: z.number().optional(),
});
