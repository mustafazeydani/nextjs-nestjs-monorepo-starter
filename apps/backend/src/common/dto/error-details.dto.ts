import { apiErrorDetailsSchema } from "@repo/schemas";
import { createZodDto } from "nestjs-zod";

export class ErrorDetailsDto extends createZodDto(apiErrorDetailsSchema) {}
