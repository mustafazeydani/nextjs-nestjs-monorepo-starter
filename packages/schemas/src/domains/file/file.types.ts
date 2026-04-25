import type z from "zod";
import type { fileDtoSchema, uploadStatusDtoSchema } from "./file.schemas";

export type FileDto = z.infer<typeof fileDtoSchema>;
export type UploadStatusDto = z.infer<typeof uploadStatusDtoSchema>;
