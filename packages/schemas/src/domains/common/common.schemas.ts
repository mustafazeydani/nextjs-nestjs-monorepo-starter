import { CONSTANTS, LIMIT } from "@repo/constants";
import { parsePhoneNumberWithError } from "libphonenumber-js";
import z from "zod";
import { stringEnumCodec, stringToIntCodec } from "../../utils";

export const apiErrorDetailsSchema = z.object({
  property: z.string().optional(),
  code: z.string(),
  message: z.string(),
});

export const apiErrorSchema = z.object({
  success: z.literal(false),
  status: z.number(),
  error: z.string(),
  message: z.string(),

  errorCode: z.string().optional(),
  details: z.array(apiErrorDetailsSchema).optional(),

  timestamp: z.string(),
});

export const phoneNumberSchema = z.string().refine((value) => {
  try {
    return parsePhoneNumberWithError(value)?.isValid() ?? false;
  } catch {
    return false;
  }
}, "Invalid phone number format");

export const offsetPageOptionsQuerySchema = z.object({
  limit: stringEnumCodec(LIMIT)
    .nullable()
    .default(CONSTANTS.DEFAULT_PAGE_LIMIT),

  page: stringToIntCodec
    .pipe(z.number().min(1))
    .nullable()
    .default(CONSTANTS.DEFAULT_CURRENT_PAGE),

  q: z.string().optional().nullable(),

  order: z.enum(CONSTANTS.ORDER).nullable().default(CONSTANTS.ORDER.DESC),
});

export const cursorPageOptionsQuerySchema = z.object({
  afterCursor: z.string().optional(),
  beforeCursor: z.string().optional(),

  limit: stringToIntCodec
    .pipe(z.number().min(1))
    .default(CONSTANTS.DEFAULT_PAGE_LIMIT),

  q: z.string().optional(),
});
