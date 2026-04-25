import type { File } from "@nest-lab/fastify-multer";
import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { ApiBody, ApiConsumes } from "@nestjs/swagger";
import type { FastifyRequestWithAuth } from "@/auth/auth.guard";
import {
  type ApiResponse,
  buildResponse,
} from "@/common/helpers/build-response";
import { ApiAuth } from "@/decorators/http-decorators";
import FileUploadInterceptor from "@/interceptors/file-upload.interceptor";
import {
  FileDto,
  FileParamsDto,
  MultipleFileDto,
  UploadStatusDto,
} from "./file.dto";
import { FileService } from "./file.service";

@Controller("file")
export class FileController {
  constructor(private readonly fileService: FileService) {}

  // ================= SINGLE =================
  @ApiAuth({ summary: "Uploads a single file (temp + queue)", type: FileDto })
  @ApiBody({
    required: true,
    schema: {
      type: "object",
      properties: {
        file: {
          type: "string",
          format: "binary",
        },
      },
    },
  })
  @ApiConsumes("multipart/form-data")
  @UseInterceptors(FileUploadInterceptor("file"))
  @Post("/upload/single/:type")
  async uploadFile(
    @UploadedFile() file: File,
    @Req() request: FastifyRequestWithAuth,
    @Param() params: FileParamsDto,
  ): Promise<ApiResponse<FileDto>> {
    const { user } = request;

    if (!file) {
      throw new BadRequestException("File is required.");
    }

    const result = await this.fileService.uploadTempFile(file, "uploads", {
      userId: user.id,
      type: params.type,
    });

    return buildResponse(FileDto, {
      data: result,
      message: "File uploaded successfully",
    });
  }

  // ================= MULTIPLE =================
  @ApiAuth({
    summary: "Uploads multiple files (temp + queue)",
    type: MultipleFileDto,
  })
  @ApiBody({
    required: true,
    schema: {
      type: "object",
      properties: {
        files: {
          type: "array",
          items: {
            type: "string",
            format: "binary",
          },
        },
      },
    },
  })
  @ApiConsumes("multipart/form-data")
  @UseInterceptors(FileUploadInterceptor("files", { multiple: true }))
  @Post("/upload/multiple/:type")
  async uploadFiles(
    @UploadedFiles() files: Array<File>,
    @Req() request: FastifyRequestWithAuth,
    @Param() params: FileParamsDto,
  ): Promise<ApiResponse<MultipleFileDto>> {
    const { user } = request;

    if (!files || files.length === 0) {
      throw new BadRequestException("Files are required.");
    }

    const result = await this.fileService.uploadMultipleTempFiles(
      files,
      "uploads",
      {
        userId: user.id,
        type: params.type,
      },
    );

    return buildResponse(MultipleFileDto, {
      data: result,
      message: "Files uploaded successfully",
    });
  }

  // ================= STATUS =================
  @ApiAuth({ summary: "Get upload processing status", type: UploadStatusDto })
  @Get("/upload/:uploadId/status")
  async getUploadStatus(
    @Param("uploadId") uploadId: string,
    @Req() request: FastifyRequestWithAuth,
  ): Promise<ApiResponse<UploadStatusDto>> {
    const { user } = request;
    const result = await this.fileService.getUploadStatus(uploadId, user.id);

    return buildResponse(UploadStatusDto, {
      data: result,
      message: "Upload status retrieved",
    });
  }
}
