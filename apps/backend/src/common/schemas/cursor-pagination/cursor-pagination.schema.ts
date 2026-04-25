import z from "zod";

export const cursorPaginationSchema = z.object({
  limit: z.number().int().positive(),

  afterCursor: z.string().optional(),
  beforeCursor: z.string().optional(),

  totalRecords: z.number().int().nonnegative(),
});
