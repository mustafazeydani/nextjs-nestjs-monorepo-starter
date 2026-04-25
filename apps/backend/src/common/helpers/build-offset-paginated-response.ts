import { CONSTANTS } from "@repo/constants";
import { ZodDto } from "nestjs-zod";
import {
  DEFAULT_CURRENT_PAGE,
  DEFAULT_PAGE_LIMIT,
} from "@/constants/app.constants";
import { ApiBaseResponseDto } from "../dto/api-base-response.dto";
import { OffsetPageOptionsDto } from "../dto/offset-pagination/offset-page-options.dto";
import { OffsetPaginationDto } from "../dto/offset-pagination/offset-pagingation.dto";
import { apiBaseResponseSchema } from "../schemas/api-base-response.schema";

/* -------------------------------------------------- */
/* HELPER TYPES                                        */
/* -------------------------------------------------- */
type InferDto<TDto extends ZodDto> = InstanceType<TDto>;

type ExtraObject<EDto extends ZodDto> =
  InferDto<EDto> extends object ? InferDto<EDto> : never;

/* -------------------------------------------------- */
/* RESPONSE TYPE                                       */
/* -------------------------------------------------- */
export type ApiOffsetPaginatedResponse<
  T,
  E extends object = Record<never, never>,
> = ApiBaseResponseDto & {
  data: {
    items: T[];
    pagination: OffsetPaginationDto;
  } & E;
};

/* -------------------------------------------------- */
/* PAGINATION BUILDER                                  */
/* -------------------------------------------------- */
type OffsetPaginationInput = {
  limit: number;
  currentPage: number;
  totalRecords: number;
};

export function buildOffsetPagination({
  limit,
  currentPage,
  totalRecords,
}: OffsetPaginationInput): OffsetPaginationDto {
  const totalPages = Math.max(1, Math.ceil(totalRecords / limit));
  return {
    limit,
    currentPage,
    totalRecords,
    totalPages,
    nextPage: currentPage < totalPages ? currentPage + 1 : undefined,
    previousPage: currentPage > 1 ? currentPage - 1 : undefined,
  };
}

/* -------------------------------------------------- */
/* BASE PARAMS                                         */
/* -------------------------------------------------- */
type BaseParams<TDto extends ZodDto> = {
  options?: OffsetPageOptionsDto;
  data: InferDto<TDto>[];
  totalRecords: number;
  message?: string;
  status?: number;
};

/* -------------------------------------------------- */
/* MAIN BUILDER                                        */
/* -------------------------------------------------- */
export function buildOffsetPaginatedResponse<TDto extends ZodDto>(
  _type: TDto,
  params: Omit<BaseParams<TDto>, "type">,
): ApiOffsetPaginatedResponse<InferDto<TDto>> & {
  withExtra<EDto extends ZodDto>(
    extraDataType: EDto,
    extraData: ExtraObject<EDto>,
  ): ApiOffsetPaginatedResponse<InferDto<TDto>, ExtraObject<EDto>>;
} {
  const options: OffsetPageOptionsDto = {
    limit: params.options?.limit ?? DEFAULT_PAGE_LIMIT,
    page: params.options?.page ?? DEFAULT_CURRENT_PAGE,
    q: params.options?.q ?? undefined,
    order: params.options?.order ?? CONSTANTS.ORDER.DESC,
  };

  const pagination = buildOffsetPagination({
    limit: options.limit,
    currentPage: options.page,
    totalRecords: params.totalRecords,
  });

  const base = apiBaseResponseSchema.parse({
    message: params.message,
    status: params.status || 200,
    timestamp: new Date().toISOString(),
  });

  const baseResponse: ApiOffsetPaginatedResponse<InferDto<TDto>> = {
    ...base,
    data: {
      items: params.data,
      pagination,
    },
  };

  function withExtra<EDto extends ZodDto>(
    _extraDataType: EDto,
    extraData: ExtraObject<EDto>,
  ): ApiOffsetPaginatedResponse<InferDto<TDto>, ExtraObject<EDto>> {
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
