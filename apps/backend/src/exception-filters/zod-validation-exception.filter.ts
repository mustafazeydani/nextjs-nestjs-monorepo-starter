import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import { FastifyReply } from "fastify";
import { ZodValidationException } from "nestjs-zod";
import { ZodError } from "zod";

@Catch(ZodValidationException)
export class ZodValidationExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ZodValidationExceptionFilter.name);

  catch(exception: ZodValidationException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const reply = ctx.getResponse<FastifyReply>();

    const zodError = exception.getZodError();

    this.logger.warn(`Zod validation failed`, zodError);

    const details =
      zodError instanceof ZodError
        ? zodError.issues.map((issue) => ({
            code: issue.code,
            message: issue.message,
            property: issue.path.join("."),
          }))
        : undefined;

    reply.status(HttpStatus.BAD_REQUEST).send({
      success: false,
      status: HttpStatus.BAD_REQUEST,
      error: "ValidationError",
      message: "Validation failed",
      details,
      timestamp: new Date().toISOString(),
    });
  }
}
