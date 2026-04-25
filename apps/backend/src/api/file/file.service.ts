import type { File } from "@nest-lab/fastify-multer";
import { InjectQueue } from "@nestjs/bullmq";
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { UploadStatus, UploadType } from "@repo/prisma/types";
import { ALL_JOBS, QUEUE_NAMES } from "@repo/queue-config";
import type { FileQueue } from "@repo/queue-config/types";
import { AwsS3Service } from "@/services/aws/aws-s3.service";
import { PrismaService } from "@/shared/prisma/prisma.service";

@Injectable()
export class FileService {
  constructor(
    private readonly awsS3Service: AwsS3Service,
    private readonly prisma: PrismaService,

    @InjectQueue(QUEUE_NAMES.FILE)
    private readonly fileQueue: FileQueue,
  ) {}

  /* ==========================================================
       UPLOAD  –  temp storage + queue processing + Upload record
    ========================================================== */

  /**
   * Upload single file → temp S3 → create Upload record → queue processing.
   * Returns the Upload record data (uploadId is the stable reference).
   */
  async uploadTempFile(
    file: File,
    folder: string,
    options: {
      userId: string;
      type: UploadType;
    },
  ) {
    if (!file) return null;

    // 1️⃣ Upload to temp folder in S3
    const tempUpload = await this.awsS3Service.uploadTempImage(file, folder);

    // 2️⃣ Create Upload record so we can track ownership + status
    const db = this.prisma.getClient();
    await db.upload.create({
      data: {
        id: tempUpload.uploadId,
        userId: options.userId,
        type: options.type,
        status: "PROCESSING",
      },
    });

    // 3️⃣ Queue the image processing job
    await this.fileQueue.add(ALL_JOBS.FILE.PROCESS_IMAGE, {
      userId: options.userId,
      tempKey: tempUpload.key,
      uploadId: tempUpload.uploadId,
      type: options.type,
    });

    return tempUpload;
  }

  /**
   * Upload multiple files → temp → create records → queue each.
   */
  async uploadMultipleTempFiles(
    files: File[],
    folder: string,
    options: {
      userId: string;
      type: UploadType;
    },
  ) {
    if (!files || files.length === 0) return [];

    const uploads = await Promise.all(
      files.map((file) => this.awsS3Service.uploadTempImage(file, folder)),
    );

    // Create all Upload records
    const db = this.prisma.getClient();
    await db.upload.createMany({
      data: uploads.map((u) => ({
        id: u.uploadId,
        userId: options.userId,
        type: options.type,
        status: "PROCESSING" as const,
      })),
    });

    // Queue all processing jobs
    await Promise.all(
      uploads.map((upload) =>
        this.fileQueue.add(ALL_JOBS.FILE.PROCESS_IMAGE, {
          userId: options.userId,
          tempKey: upload.key,
          uploadId: upload.uploadId,
          type: options.type,
        }),
      ),
    );

    return uploads;
  }

  /* ==========================================================
       COMMIT  –  called by domain endpoints when saving a form
       Example: PATCH /profile { image: "upload-id-here" }
    ========================================================== */

  /**
   * Validates that the uploadId belongs to the given user and is READY.
   * Returns the Upload record or throws.
   */
  async validateUpload(uploadId: string, userId: string) {
    const db = this.prisma.getClient();
    const upload = await db.upload.findUnique({ where: { id: uploadId } });

    if (!upload || upload.userId !== userId) {
      throw new NotFoundException("Upload not found");
    }

    return upload;
  }

  async validateReadyUpload(
    uploadId: string,
    userId: string,
    type?: UploadType,
  ) {
    const upload = await this.validateUpload(uploadId, userId);

    if (type && upload.type !== type) {
      throw new BadRequestException("Upload type does not match");
    }

    if (upload.status !== UploadStatus.READY) {
      throw new BadRequestException("Upload is not ready yet");
    }

    return upload;
  }

  /* ==========================================================
       CLEANUP  –  queue deletion of old upload's S3 files
    ========================================================== */

  /**
   * Queue cleanup of an old upload when it is replaced.
   * Also deletes the Upload record.
   */
  async queueCleanup(uploadId: string, type: UploadType) {
    const db = this.prisma.getClient();

    // Delete the Upload record
    await db.upload.delete({ where: { id: uploadId } }).catch(() => {
      // Record may already be gone — that's fine
    });

    // Queue S3 folder deletion in the worker
    await this.fileQueue.add(ALL_JOBS.FILE.CLEANUP_UPLOAD, {
      uploadId,
      type,
    });
  }

  /* ==========================================================
       STATUS  –  check if an upload has finished processing
    ========================================================== */

  async getUploadStatus(uploadId: string, userId: string) {
    const db = this.prisma.getClient();
    const upload = await db.upload.findUnique({ where: { id: uploadId } });

    if (!upload || upload.userId !== userId) {
      throw new NotFoundException("Upload not found");
    }

    return { uploadId: upload.id, status: upload.status };
  }
}
