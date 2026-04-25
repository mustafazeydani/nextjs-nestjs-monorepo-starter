import { createZodDto } from "nestjs-zod";
import { apiBaseResponseSchema } from "../schemas/api-base-response.schema";

export class ApiBaseResponseDto extends createZodDto(apiBaseResponseSchema) {}
