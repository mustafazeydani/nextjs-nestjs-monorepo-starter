import { HttpStatus } from "@nestjs/common";
import { createZodDto } from "nestjs-zod";
import z from "zod";
import { errorSchema } from "../schemas/error.schema";

const omittedErrorSchema = errorSchema.omit({ stack: true, trace: true });

const createStatusErrorSchema = <TStatus extends number>(status: TStatus) =>
  omittedErrorSchema.extend({
    status: z.literal(status),
  });

export class ErrorDto extends createZodDto(errorSchema) {}

export class OmittedErrorDto extends createZodDto(omittedErrorSchema) {}

export class BadRequestErrorDto extends createZodDto(
  createStatusErrorSchema(HttpStatus.BAD_REQUEST),
) {}

export class UnauthorizedErrorDto extends createZodDto(
  createStatusErrorSchema(HttpStatus.UNAUTHORIZED),
) {}

export class ForbiddenErrorDto extends createZodDto(
  createStatusErrorSchema(HttpStatus.FORBIDDEN),
) {}

export class NotFoundErrorDto extends createZodDto(
  createStatusErrorSchema(HttpStatus.NOT_FOUND),
) {}

export class UnprocessableEntityErrorDto extends createZodDto(
  createStatusErrorSchema(HttpStatus.UNPROCESSABLE_ENTITY),
) {}

export class InternalServerErrorDto extends createZodDto(
  createStatusErrorSchema(HttpStatus.INTERNAL_SERVER_ERROR),
) {}

export const ERROR_DTO_BY_STATUS = {
  [HttpStatus.BAD_REQUEST]: BadRequestErrorDto,
  [HttpStatus.UNAUTHORIZED]: UnauthorizedErrorDto,
  [HttpStatus.FORBIDDEN]: ForbiddenErrorDto,
  [HttpStatus.NOT_FOUND]: NotFoundErrorDto,
  [HttpStatus.UNPROCESSABLE_ENTITY]: UnprocessableEntityErrorDto,
  [HttpStatus.INTERNAL_SERVER_ERROR]: InternalServerErrorDto,
} as const;

type KnownErrorStatus = keyof typeof ERROR_DTO_BY_STATUS;

export function getErrorDtoByStatus(status: number) {
  return ERROR_DTO_BY_STATUS[status as KnownErrorStatus] ?? OmittedErrorDto;
}
