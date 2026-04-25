import { z } from "zod";

export const offsetPaginationSchema = z.object({
  limit: z.number().int().nonnegative(),
  currentPage: z.number().int().positive(),

  nextPage: z.number().int().positive().optional(),
  previousPage: z.number().int().positive().optional(),

  totalRecords: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});
