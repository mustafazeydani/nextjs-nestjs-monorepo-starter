import z from "zod";

export const fileDtoSchema = z.object({
  uploadId: z.string(),
  key: z.string(),
  mimetype: z.string(),
  size: z.number(),
});

export const uploadStatusDtoSchema = z.object({
  uploadId: z.string(),
  status: z.enum(["PROCESSING", "READY", "FAILED"]),
});
