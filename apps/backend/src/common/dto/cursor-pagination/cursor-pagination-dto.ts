import { createZodDto } from "nestjs-zod";
import { cursorPaginationSchema } from "@/common/schemas/cursor-pagination/cursor-pagination.schema";

export class CursorPaginationDto extends createZodDto(cursorPaginationSchema) {}
