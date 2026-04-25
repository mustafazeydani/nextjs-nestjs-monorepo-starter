import { zodSchemas } from "@repo/prisma";
import { fileDtoSchema, uploadStatusDtoSchema } from "@repo/schemas";
import { createZodDto } from "nestjs-zod";
import z from "zod";

export class FileDto extends createZodDto(fileDtoSchema) {}
export class FileParamsDto extends createZodDto(
  z.object({
    type: zodSchemas.UploadTypeSchema,
  }),
) {}
export class MultipleFileDto extends createZodDto(fileDtoSchema.array()) {}
export class UploadStatusDto extends createZodDto(uploadStatusDtoSchema) {}
