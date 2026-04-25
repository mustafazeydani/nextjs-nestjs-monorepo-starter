import { ZodDto } from "nestjs-zod";
import z from "zod";
import { ApiBaseResponseDto } from "../dto/api-base-response.dto";

export type ApiResponse<T> = ApiBaseResponseDto & { data: T };

export function buildResponse<T extends ZodDto<z.ZodTypeAny, boolean>>(
  _type: T,
  args: {
    data: InstanceType<T>;
    message?: string;
    status?: number;
  },
): ApiResponse<InstanceType<T>> {
  return {
    success: true,
    data: args.data,
    message: args.message ?? "Data fetched successfully",
    status: args.status ?? 200,
    timestamp: new Date().toISOString(),
  };
}
