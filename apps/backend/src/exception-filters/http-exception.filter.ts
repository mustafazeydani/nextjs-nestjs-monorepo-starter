import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { FastifyReply } from "fastify";
import { ZodSerializationException } from "nestjs-zod";
import { ZodError } from "zod";
import { ErrorDto } from "@/common/dto/error.dto";
import type { GlobalConfig } from "@/config/config.type";

@Catch(HttpException)
@Injectable()
export class GlobalHttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalHttpExceptionFilter.name);

  constructor(private readonly configService: ConfigService<GlobalConfig>) {}

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const reply = ctx.getResponse<FastifyReply>();

    // If reply was already sent, don't try to send again
    if (reply.sent) {
      this.logger.error(
        `Exception caught after reply already sent: ${exception.message}`,
        exception.stack,
      );
      return;
    }

    const isProduction =
      this.configService.get("app.nodeEnv", { infer: true }) === "production";

    let status = exception.getStatus?.() ?? HttpStatus.INTERNAL_SERVER_ERROR;
    let error = exception.name;
    let message = "Internal server error";
    let details:
      | { code: string; message: string; property?: string }[]
      | undefined;

    /**
     * Zod Serialization (response output)
     * → server-side contract violation
     */
    if (exception instanceof ZodSerializationException) {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      error = "SerializationError";
      message = "Response validation failed";

      const zodError = exception.getZodError();
      if (zodError instanceof ZodError) {
        this.logger.error(`ZodSerializationException: ${zodError.message}`);
        details = zodError.issues.map((issue) => ({
          code: issue.code,
          message: issue.message,
          property: issue.path.join("."),
        }));
      }
    } else {
      /**
       * Regular HttpException
       */
      const response = exception.getResponse();

      if (typeof response === "string") {
        message = response;
      } else if (typeof response === "object" && response) {
        // biome-ignore lint/suspicious/noExplicitAny: response object may have any structure
        const res = response as any;

        message = Array.isArray(res.message)
          ? res.message.join(", ")
          : (res.message ?? message);

        error = res.error ?? error;

        details = Array.isArray(res.details)
          ? // biome-ignore lint/suspicious/noExplicitAny: details array elements may have any structure
            res.details.map((d: any) => ({
              code: typeof d.code === "string" ? d.code : "UNKNOWN",
              message:
                typeof d.message === "string" ? d.message : "Unknown error",
              ...(d.property ? { property: d.property } : {}),
            }))
          : undefined;

        this.logger.error(`HTTP Exception: ${JSON.stringify(res)}`);
      }
    }

    const errorResponse: ErrorDto = {
      success: false,
      status,
      error,
      message,
      details,
      timestamp: new Date().toISOString(),
      ...(isProduction ? {} : { stack: exception.stack }),
    };

    reply.status(status).send(errorResponse);
  }
}
