import { cursorPageOptionsQuerySchema } from "@repo/schemas";
import { createZodDto } from "nestjs-zod";

export class CursorPageOptionsDto extends createZodDto(
  cursorPageOptionsQuerySchema,
) {}
