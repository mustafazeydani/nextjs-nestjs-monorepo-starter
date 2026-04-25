import { STATUS_CODES } from "node:http";
import { applyDecorators, HttpStatus, UseGuards } from "@nestjs/common";
import {
  ApiOperation,
  type ApiOperationOptions,
  ApiResponse as ApiResponseSwagger,
  ApiSecurity,
} from "@nestjs/swagger";
import { type ZodDto } from "nestjs-zod";
import type z from "zod";
import { AccountTypeGuard } from "@/auth/account-type.guard";
import { getErrorDtoByStatus } from "@/common/dto/error.dto";
import type { Session } from "@/config/auth/better-auth.config";
import { ApiPaginatedResponse } from "./api-paginated-reponse";
import { ApiResponse } from "./api-response";
import { RequireAccountType } from "./auth/account-type.decorator";
import { OptionalAuth } from "./auth/optional-auth.decorator";
import { Public } from "./auth/public.decorator";

type ApiResponseType = number;
type PaginationType = "offset" | "cursor";
type AccountType = Extract<Session["user"]["accountType"], string>;

interface IApiOptions<
  T extends ZodDto<z.ZodTypeAny, boolean>,
  G extends ZodDto<z.ZodTypeAny, boolean> | undefined = undefined,
> {
  type: T;
  extraDataType?: G;
  tags?: string[];
  summary?: string;
  description?: string;
  accountType?: AccountType;
  errorResponses?: ApiResponseType[];
  status?: HttpStatus;
  isPaginated?: boolean;
  paginationType?: PaginationType;
  operations?: ApiOperationOptions;
}

/**
 * Public route decorator (no auth required)
 */
export function ApiPublic<
  T extends ZodDto<z.ZodTypeAny, false>,
  G extends ZodDto<z.ZodTypeAny, boolean> | undefined = undefined,
>(options: IApiOptions<T, G>): MethodDecorator {
  const defaultStatusCode = HttpStatus.OK;

  const defaultErrorResponses = [
    HttpStatus.BAD_REQUEST,
    HttpStatus.NOT_FOUND,
    HttpStatus.UNPROCESSABLE_ENTITY,
    HttpStatus.INTERNAL_SERVER_ERROR,
  ];

  const isPaginated = options.isPaginated ?? false;
  const status = options.status ?? defaultStatusCode;
  const description =
    options.description ?? (status === HttpStatus.CREATED ? "Created" : "OK");
  const paginationType = options.paginationType ?? "offset";

  const errorResponses = (options.errorResponses ?? defaultErrorResponses).map(
    (status) =>
      ApiResponseSwagger({
        status,
        type: getErrorDtoByStatus(status),
        description: STATUS_CODES[status],
      }),
  );

  return applyDecorators(
    Public(),
    ApiOperation({
      tags: options.tags,
      summary: options.summary,
      ...(options.operations ?? {}),
    }),
    isPaginated
      ? ApiPaginatedResponse({
          type: options.type,
          status,
          description,
          paginationType,
          extraDataType: options.extraDataType,
        })
      : ApiResponse({
          type: options.type,
          status,
          description,
        }),
    ...errorResponses,
  );
}

/**
 * Authenticated route decorator
 */
export function ApiAuth<
  T extends ZodDto<z.ZodTypeAny, false>,
  G extends ZodDto<z.ZodTypeAny, boolean> | undefined = undefined,
>(options: IApiOptions<T, G>): MethodDecorator {
  const defaultStatusCode = HttpStatus.OK;

  const defaultErrorResponses = [
    HttpStatus.BAD_REQUEST,
    HttpStatus.UNAUTHORIZED,
    HttpStatus.FORBIDDEN,
    HttpStatus.NOT_FOUND,
    HttpStatus.UNPROCESSABLE_ENTITY,
    HttpStatus.INTERNAL_SERVER_ERROR,
  ];

  const isPaginated = options.isPaginated ?? false;
  const status = options.status ?? defaultStatusCode;
  const description =
    options.description ?? (status === HttpStatus.CREATED ? "Created" : "OK");
  const paginationType = options.paginationType ?? "offset";

  const errorResponses = (options.errorResponses ?? defaultErrorResponses).map(
    (status) =>
      ApiResponseSwagger({
        status,
        type: getErrorDtoByStatus(status),
        description: STATUS_CODES[status],
      }),
  );

  return applyDecorators(
    ApiOperation({
      tags: options.tags,
      summary: options.summary,
      ...(options.operations ?? {}),
    }),
    ApiSecurity("session"),
    ...(options.accountType ? [RequireAccountType(options.accountType)] : []),
    UseGuards(AccountTypeGuard),
    isPaginated
      ? ApiPaginatedResponse({
          type: options.type,
          status,
          description,
          paginationType,
          extraDataType: options.extraDataType,
        })
      : ApiResponse({
          type: options.type,
          status,
          description,
        }),
    ...errorResponses,
  );
}

/**
 * Optional authenticated route decorator
 */
export function ApiOptionalAuth<
  T extends ZodDto<z.ZodTypeAny, false>,
  G extends ZodDto<z.ZodTypeAny, boolean> | undefined = undefined,
>(options: IApiOptions<T, G>): MethodDecorator {
  const defaultStatusCode = HttpStatus.OK;

  const defaultErrorResponses = [
    HttpStatus.BAD_REQUEST,
    HttpStatus.NOT_FOUND,
    HttpStatus.UNPROCESSABLE_ENTITY,
    HttpStatus.INTERNAL_SERVER_ERROR,
  ];

  const isPaginated = options.isPaginated ?? false;
  const status = options.status ?? defaultStatusCode;
  const description =
    options.description ?? (status === HttpStatus.CREATED ? "Created" : "OK");
  const paginationType = options.paginationType ?? "offset";

  const errorResponses = (options.errorResponses ?? defaultErrorResponses).map(
    (status) =>
      ApiResponseSwagger({
        status,
        type: getErrorDtoByStatus(status),
        description: STATUS_CODES[status],
      }),
  );

  return applyDecorators(
    ApiOperation({
      tags: options.tags,
      summary: options.summary,
      ...(options.operations ?? {}),
    }),
    OptionalAuth(),
    isPaginated
      ? ApiPaginatedResponse({
          type: options.type,
          status,
          description,
          paginationType,
          extraDataType: options.extraDataType,
        })
      : ApiResponse({
          type: options.type,
          status,
          description,
        }),
    ...errorResponses,
  );
}
