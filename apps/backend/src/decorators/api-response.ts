import { ZodDto, ZodResponse } from "nestjs-zod";
import z from "zod";
import { createApiResponseDto } from "@/common/dto/api-response.dto";

export const ApiResponse = <T extends ZodDto<z.ZodTypeAny, boolean>>(options: {
  type: T;
  status: number;
  description?: string;
}) =>
  ZodResponse({
    status: options.status,
    description: options.description,
    type: createApiResponseDto(options.type, `${options.type.name}Response`),
  });
