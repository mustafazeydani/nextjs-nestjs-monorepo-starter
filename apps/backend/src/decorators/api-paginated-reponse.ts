import { ZodDto, ZodResponse } from "nestjs-zod";
import z from "zod";

import { createApiCursorPaginatedResponseDto } from "@/common/dto/cursor-pagination/cursor-paginated-response.dto";
import { createApiOffsetPaginatedResponseDto } from "@/common/dto/offset-pagination/offset-paginated-response.dto";

export function ApiPaginatedResponse<
  T extends ZodDto<z.ZodTypeAny, boolean>,
  G extends ZodDto<z.ZodTypeAny, boolean> | undefined = undefined,
>(options: {
  type: T;
  status: number;
  description?: string;
  paginationType?: "offset" | "cursor";
  extraDataType?: G;
}) {
  // biome-ignore lint/suspicious/noExplicitAny: type reflection requires any
  const typeName = (options.type as any).name || "Unknown";

  return options.paginationType === "cursor"
    ? ZodResponse({
        status: options.status,
        description: options.description,
        type: createApiCursorPaginatedResponseDto(
          options.type,
          `${typeName}CursorPaginatedResponse`,
          options.extraDataType,
        ),
      })
    : ZodResponse({
        status: options.status,
        description: options.description,
        type: createApiOffsetPaginatedResponseDto(
          options.type,
          `${typeName}OffsetPaginatedResponse`,
          options.extraDataType,
        ),
      });
}
