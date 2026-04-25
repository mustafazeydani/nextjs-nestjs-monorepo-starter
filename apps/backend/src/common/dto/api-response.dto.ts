import { createZodDto, ZodDto } from "nestjs-zod";
import z from "zod";
import { apiBaseResponseSchema } from "../schemas/api-base-response.schema";

export const createApiResponseDto = <T extends ZodDto<z.ZodTypeAny, boolean>>(
  itemType: T,
  name: string,
) => {
  const ResponseClass = createZodDto(
    apiBaseResponseSchema.extend({
      data: itemType.schema,
    }),
  );

  // Set a unique name to avoid duplicate DTO detection
  Object.defineProperty(ResponseClass, "name", {
    value: name,
  });

  return ResponseClass;
};
