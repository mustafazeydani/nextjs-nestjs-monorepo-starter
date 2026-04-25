import { offsetPageOptionsQuerySchema } from "@repo/schemas";
import { createZodDto } from "nestjs-zod";

export class OffsetPageOptionsDto extends createZodDto(
  offsetPageOptionsQuerySchema,
) {}
