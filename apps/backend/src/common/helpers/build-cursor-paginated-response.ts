import { ZodDto } from "nestjs-zod";
import { DEFAULT_PAGE_LIMIT } from "@/constants/app.constants";
import { ApiBaseResponseDto } from "../dto/api-base-response.dto";
import { CursorPageOptionsDto } from "../dto/cursor-pagination/cursor-page-options.dto";
import { CursorPaginationDto } from "../dto/cursor-pagination/cursor-pagination-dto";
import { apiBaseResponseSchema } from "../schemas/api-base-response.schema";

/* -------------------------------------------------- */
/* HELPER TYPES                                       */
/* -------------------------------------------------- */
type InferDto<TDto extends ZodDto> = InstanceType<TDto>;

type ExtraObject<EDto extends ZodDto> =
  InferDto<EDto> extends object ? InferDto<EDto> : never;

/* -------------------------------------------------- */
/* RESPONSE TYPE                                      */
/* -------------------------------------------------- */
export type ApiCursorPaginatedResponse<
  T,
  E extends object = Record<never, never>,
> = ApiBaseResponseDto & {
  data: {
    items: T[];
    pagination: CursorPaginationDto;
  } & E;
};

/* -------------------------------------------------- */
/* PAGINATION BUILDER                                 */
/* -------------------------------------------------- */
type CursorPaginationInput = {
  limit: number;
  totalRecords: number;
  nextCursor?: string;
  previousCursor?: string;
};

export function buildCursorPagination({
  limit,
  totalRecords,
  nextCursor,
  previousCursor,
}: CursorPaginationInput): CursorPaginationDto {
  return {
    limit,
    totalRecords,
    afterCursor: nextCursor,
    beforeCursor: previousCursor,
  };
}

/* -------------------------------------------------- */
/* BASE PARAMS                                        */
/* -------------------------------------------------- */
type BaseParams<TDto extends ZodDto> = {
  options?: CursorPageOptionsDto;
  data: InferDto<TDto>[];
  totalRecords: number;
  nextCursor?: string;
  previousCursor?: string;
  message?: string;
  status?: number;
};

/* -------------------------------------------------- */
/* MAIN BUILDER                                       */
/* -------------------------------------------------- */
export function buildCursorPaginatedResponse<TDto extends ZodDto>(
  _type: TDto,
  params: BaseParams<TDto>,
): ApiCursorPaginatedResponse<InferDto<TDto>> & {
  withExtra<EDto extends ZodDto>(
    extraDataType: EDto,
    extraData: ExtraObject<EDto>,
  ): ApiCursorPaginatedResponse<InferDto<TDto>, ExtraObject<EDto>>;
} {
  const options: CursorPageOptionsDto = {
    limit: params.options?.limit ?? DEFAULT_PAGE_LIMIT,
    q: params.options?.q ?? undefined,
  };

  const pagination = buildCursorPagination({
    limit: options.limit,
    totalRecords: params.totalRecords,
    nextCursor: params.nextCursor,
    previousCursor: params.previousCursor,
  });

  const base = apiBaseResponseSchema.parse({
    message: params.message,
    status: params.status ?? 200,
    timestamp: new Date().toISOString(),
  });

  const baseResponse: ApiCursorPaginatedResponse<InferDto<TDto>> = {
    ...base,
    data: {
      items: params.data,
      pagination,
    },
  };

  function withExtra<EDto extends ZodDto>(
    _extraDataType: EDto,
    extraData: ExtraObject<EDto>,
  ): ApiCursorPaginatedResponse<InferDto<TDto>, ExtraObject<EDto>> {
    return {
      ...base,
      data: {
        items: params.data,
        pagination,
        ...extraData,
      },
    };
  }

  return {
    ...baseResponse,
    withExtra,
  };
}
