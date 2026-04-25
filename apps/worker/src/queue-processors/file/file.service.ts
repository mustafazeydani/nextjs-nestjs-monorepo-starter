// ignore typescript in this file
import type { Readable } from "node:stream";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { prisma } from "@repo/prisma";
import { UploadType } from "@repo/prisma/types";
import sharp from "sharp";
import { env } from "@/config/env";
import { logger } from "@/lib/logger";
import { s3Client } from "@/lib/s3";
import { toKebabCase } from "@/utils/helpers";

export interface ResizeOptions {
  width?: number;
  height?: number;
  fit?: "cover" | "contain" | "fill" | "inside" | "outside";
}

export interface ImageVariants {
  thumbnail: string;
  medium: string;
  large: string;
  original: string;
  article16x9?: string;
  article4x3?: string;
  article1x1?: string;
}

export class ImageProcessingService {
  private readonly BUCKET = env.AWS_S3_BUCKET;
  private readonly envPrefix = env.NODE_ENV;

  /**
   * Process and optimize image uploaded by user
   * Converts to WebP, generates variants, and stores them.
   * Marks the Upload record as READY when done (or FAILED on error).
   */
  async processImage(
    tempKey: string,
    uploadId: string,
    type: UploadType,
  ): Promise<ImageVariants> {
    try {
      logger.info(
        { tempKey, type },
        `Starting image processing for upload: ${uploadId}`,
      );

      // Download image from S3
      const imageBuffer = await this.downloadFromS3(tempKey);

      if (!imageBuffer) {
        throw new Error(`No image data found for ${tempKey}`);
      }

      // Get image metadata
      const metadata = await sharp(imageBuffer).metadata();
      logger.debug(
        {
          width: metadata.width,
          height: metadata.height,
          format: metadata.format,
        },
        `Image metadata`,
      );

      // Generate base path for variants
      const basePath = `${this.envPrefix}/uploads/${toKebabCase(type)}/${uploadId}`;

      // Generate all variants concurrently
      const variants = await this.generateVariants(imageBuffer, basePath, type);

      // Delete temp file
      // await this.deleteSoftly(tempKey);

      // Mark Upload record as READY
      await this.updateUploadStatus(uploadId, "READY");

      logger.info(
        { variants },
        `Image processing completed for upload: ${uploadId}`,
      );

      return variants;
    } catch (error) {
      logger.error(
        { err: error },
        `Image processing failed for upload ${uploadId}`,
      );

      // Mark Upload record as FAILED
      await this.updateUploadStatus(uploadId, "FAILED");

      throw error;
    }
  }

  /**
   * Clean up all S3 objects for a given upload (final variants folder).
   * Called when a user replaces an image or an orphaned upload is garbage-collected.
   */
  async cleanupUpload(uploadId: string, type: UploadType): Promise<void> {
    const prefix = `${this.envPrefix}/uploads/${toKebabCase(type)}/${uploadId}`;

    try {
      logger.info({ prefix }, `Cleaning up S3 objects for upload: ${uploadId}`);

      const listCommand = new ListObjectsV2Command({
        Bucket: this.BUCKET,
        Prefix: prefix,
      });

      const response = await s3Client.send(listCommand);

      if (!response.Contents || response.Contents.length === 0) {
        logger.debug(`No objects found for prefix: ${prefix}`);
        return;
      }

      // Delete all objects under the prefix
      await Promise.all(
        response.Contents.map((obj) => {
          if (!obj.Key) return Promise.resolve();
          return this.deleteSoftly(obj.Key);
        }),
      );

      logger.info(
        `Cleaned up ${response.Contents.length} objects for upload: ${uploadId}`,
      );
    } catch (error) {
      logger.error({ err: error }, `Failed to cleanup upload ${uploadId}`);
      throw error;
    }
  }

  /**
   * Generate multiple image variants (thumbnail, medium, large, original) in WebP
   */
  private async generateVariants(
    imageBuffer: Buffer,
    basePath: string,
    type: UploadType,
  ): Promise<ImageVariants> {
    try {
      // Process all variants concurrently
      const [thumbnailBuffer, mediumBuffer, largeBuffer, originalBuffer] =
        await Promise.all([
          sharp(imageBuffer)
            .resize(150, 150, { fit: "cover", withoutEnlargement: true })
            .webp({ quality: 75 })
            .toBuffer(),
          sharp(imageBuffer)
            .resize(600, 600, { fit: "cover", withoutEnlargement: true })
            .webp({ quality: 80 })
            .toBuffer(),
          sharp(imageBuffer)
            .resize(1200, 1200, { fit: "cover", withoutEnlargement: true })
            .webp({ quality: 85 })
            .toBuffer(),
          sharp(imageBuffer).webp({ quality: 90 }).toBuffer(),
        ]);

      const variants: ImageVariants = {
        thumbnail: `${basePath}/thumbnail.webp`,
        medium: `${basePath}/medium.webp`,
        large: `${basePath}/large.webp`,
        original: `${basePath}/original.webp`,
      };

      const uploadTasks = [
        this.uploadToS3(variants.thumbnail, thumbnailBuffer),
        this.uploadToS3(variants.medium, mediumBuffer),
        this.uploadToS3(variants.large, largeBuffer),
        this.uploadToS3(variants.original, originalBuffer),
      ];

      if (type === UploadType.BLOG_COVER) {
        const [article16x9Buffer, article4x3Buffer, article1x1Buffer] =
          await Promise.all([
            sharp(imageBuffer)
              .resize(1200, 675, { fit: "cover", withoutEnlargement: true })
              .webp({ quality: 85 })
              .toBuffer(),
            sharp(imageBuffer)
              .resize(1200, 900, { fit: "cover", withoutEnlargement: true })
              .webp({ quality: 85 })
              .toBuffer(),
            sharp(imageBuffer)
              .resize(1200, 1200, { fit: "cover", withoutEnlargement: true })
              .webp({ quality: 85 })
              .toBuffer(),
          ]);

        variants.article16x9 = `${basePath}/article-16x9.webp`;
        variants.article4x3 = `${basePath}/article-4x3.webp`;
        variants.article1x1 = `${basePath}/article-1x1.webp`;

        uploadTasks.push(
          this.uploadToS3(variants.article16x9, article16x9Buffer),
          this.uploadToS3(variants.article4x3, article4x3Buffer),
          this.uploadToS3(variants.article1x1, article1x1Buffer),
        );
      }

      await Promise.all(uploadTasks);

      logger.debug(variants, `Variants generated and uploaded`);
      return variants;
    } catch (error) {
      logger.error({ err: error }, `Failed to generate variants`);
      throw error;
    }
  }

  /**
   * Update the Upload record status in the database
   */
  private async updateUploadStatus(
    uploadId: string,
    status: "READY" | "FAILED",
  ): Promise<void> {
    try {
      await prisma.upload.update({
        where: { id: uploadId },
        data: { status },
      });
      logger.debug(`Upload ${uploadId} status updated to ${status}`);
    } catch (error) {
      // Upload record may have been deleted (orphan cleanup race) — log but don't throw
      logger.warn(
        { err: error },
        `Failed to update upload ${uploadId} status to ${status}`,
      );
    }
  }

  /**
   * Download file from S3
   */
  private async downloadFromS3(key: string): Promise<Buffer> {
    try {
      const getCommand = new GetObjectCommand({
        Bucket: this.BUCKET,
        Key: key,
      });
      const response = await s3Client.send(getCommand);

      if (!response.Body) {
        throw new Error(`No data received for ${key}`);
      }

      return this.streamToBuffer(response.Body as Readable);
    } catch (error) {
      logger.error({ err: error }, `Failed to download from S3: ${key}`);
      throw error;
    }
  }

  /**
   * Upload file to S3
   */
  private async uploadToS3(key: string, body: Buffer): Promise<void> {
    try {
      const putCommand = new PutObjectCommand({
        Bucket: this.BUCKET,
        Key: key,
        Body: body,
        ContentType: "image/webp",
      });

      await s3Client.send(putCommand);
      logger.debug(`Uploaded to S3: ${key}`);
    } catch (error) {
      logger.error({ err: error }, `Failed to upload to S3: ${key}`);
      throw error;
    }
  }

  /**
   * Delete file from S3 (soft - doesn't throw on error)
   */
  private async deleteSoftly(key: string): Promise<void> {
    try {
      const deleteCommand = new DeleteObjectCommand({
        Bucket: this.BUCKET,
        Key: key,
      });
      await s3Client.send(deleteCommand);
      logger.debug(`Deleted from S3: ${key}`);
    } catch (error) {
      logger.warn({ err: error }, `Failed to delete from S3: ${key}`);
    }
  }

  /**
   * Convert stream to buffer
   */
  private async streamToBuffer(stream: Readable): Promise<Buffer> {
    const chunks: Buffer[] = [];

    return new Promise((resolve, reject) => {
      stream.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
      stream.on("error", (err) => reject(err));
      stream.on("end", () => resolve(Buffer.concat(chunks)));
    });
  }
}

export const imageProcessingService = new ImageProcessingService();
