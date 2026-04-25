import type z from "zod";
import type {
  apiErrorDetailsSchema,
  apiErrorSchema,
  phoneNumberSchema,
} from "./common.schemas";

export type ApiError = z.infer<typeof apiErrorSchema>;
export type ApiErrorDetails = z.infer<typeof apiErrorDetailsSchema>;
export type PhoneNumber = z.infer<typeof phoneNumberSchema>;
