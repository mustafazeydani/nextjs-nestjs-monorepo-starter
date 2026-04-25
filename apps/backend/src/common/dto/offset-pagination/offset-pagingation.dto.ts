import { createZodDto } from "nestjs-zod";
import { offsetPaginationSchema } from "@/common/schemas/offset-pagination/offset-pagination.schema";

export class OffsetPaginationDto extends createZodDto(offsetPaginationSchema) {}
