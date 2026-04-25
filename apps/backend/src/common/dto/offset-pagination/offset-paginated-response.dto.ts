import { createZodDto, ZodDto } from "nestjs-zod";
import z from "zod";
import { apiBaseResponseSchema } from "@/common/schemas/api-base-response.schema";
import { offsetPaginationSchema } from "@/common/schemas/offset-pagination/offset-pagination.schema";

export const createApiOffsetPaginatedResponseDto = <
  T extends ZodDto<z.ZodTypeAny, boolean>,
  G extends ZodDto<z.ZodTypeAny, boolean> | undefined = undefined,
>(
  itemType: T,
  name: string,
  extraDataType?: G,
) => {
  const baseDataSchema = z.object({
    items: z.array(itemType.schema),
    pagination: offsetPaginationSchema,
  });

  const finalDataSchema =
    extraDataType && extraDataType.schema instanceof z.ZodObject
      ? baseDataSchema.extend(extraDataType.schema.shape)
      : baseDataSchema;

  const ResponseClass = createZodDto(
    apiBaseResponseSchema.extend({
      data: finalDataSchema,
    }),
  );

  Object.defineProperty(ResponseClass, "name", {
    value: name,
  });

  return ResponseClass;
};
