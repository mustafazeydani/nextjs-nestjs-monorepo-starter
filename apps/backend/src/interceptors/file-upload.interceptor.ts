import { FileInterceptor, FilesInterceptor } from "@nest-lab/fastify-multer";
import {
  type CallHandler,
  type ExecutionContext,
  Inject,
  Injectable,
  mixin,
  type NestInterceptor,
  type Type,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { GlobalConfig } from "@/config/config.type";

type FileInterceptorParameters = Parameters<typeof FileInterceptor>;

function FileUploadInterceptor(
  field: FileInterceptorParameters[0],
  options?: FileInterceptorParameters[1] & {
    multiple?: boolean;
    maxCount?: number;
  },
): Type<NestInterceptor> {
  @Injectable()
  class MixinInterceptor implements NestInterceptor {
    private readonly delegate: NestInterceptor;

    constructor(
      @Inject(ConfigService)
      private readonly configService: ConfigService<GlobalConfig>,
    ) {
      const {
        multiple: _multiple,
        maxCount: _maxCount,
        ...multerOptions
      } = options ?? {};

      const appliedOptions: FileInterceptorParameters[1] = {
        limits: { fileSize: 10e6, ...(options?.limits ?? {}) },
        ...multerOptions,
      };

      const InterceptorClass = options?.multiple
        ? FilesInterceptor(field, options?.maxCount ?? 10, appliedOptions)
        : FileInterceptor(field, appliedOptions);

      this.delegate = new InterceptorClass(this.configService);
    }

    intercept(context: ExecutionContext, next: CallHandler) {
      return this.delegate.intercept(context, next);
    }
  }

  return mixin(MixinInterceptor);
}

export default FileUploadInterceptor;
