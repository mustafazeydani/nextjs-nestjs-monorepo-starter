import { Readable } from "node:stream";
import {
  CopyObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  PutObjectCommandInput,
  S3Client,
} from "@aws-sdk/client-s3";
import { File } from "@nest-lab/fastify-multer";
import { BadRequestException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { v4 as uuid } from "uuid";
import { GlobalConfig } from "@/config/config.type";

/* ============================================================
   TYPES
============================================================ */

interface UploadBufferOptions {
  folder: string;
  filename: string;
  contentType?: string;
  useEnv?: boolean;
  randomize?: boolean;
}

interface KeyOptions {
  folder: string;
  filename: string;
  useEnv?: boolean;
  randomize?: boolean;
}

/* ============================================================
   SERVICE
============================================================ */

@Injectable()
export class AwsS3Service {
  private readonly s3: S3Client;
  private readonly bucket: string;
  private readonly envPrefix: string;

  private readonly allowedMimeTypes = new Map<string, string>([
    ["image/jpeg", "jpg"],
    ["image/jpg", "jpg"],
    ["image/png", "png"],
    ["image/webp", "webp"],
    ["image/avif", "avif"],
  ]);

  constructor(private readonly config: ConfigService<GlobalConfig>) {
    // console log to verify config values are loaded correctly
    this.s3 = new S3Client({
      region: this.config.getOrThrow("aws.region", { infer: true }),
      credentials: {
        accessKeyId: this.config.getOrThrow("aws.accessKey", { infer: true }),
        secretAccessKey: this.config.getOrThrow("aws.secretKey", {
          infer: true,
        }),
      },
    });

    this.bucket = this.config.getOrThrow("aws.bucket", { infer: true });
    this.envPrefix = this.config.getOrThrow("app.nodeEnv", { infer: true });
  }

  /* ============================================================
     PUBLIC METHODS
  ============================================================ */

  /**
   * Upload image to a temporary folder
   * Used by controllers before queue processing
   */
  async uploadTempImage(file: File, folder: string) {
    this.validateImage(file);

    const uploadId = uuid();
    const ext = this.getExtensionFromMime(file.mimetype);

    const key = await this.uploadBuffer(file.buffer, {
      folder: `tmp/${folder}/${uploadId}`,
      filename: `original.${ext}`,
      contentType: file.mimetype,
      randomize: false,
    });

    return {
      uploadId,
      key,
      mimetype: file.mimetype,
      size: file.size,
    };
  }

  /**
   * Upload raw buffer (used by workers)
   */
  async uploadBuffer(
    buffer: Buffer,
    options: UploadBufferOptions,
  ): Promise<string> {
    const key = this.constructKey({
      folder: options.folder,
      filename: options.filename,
      useEnv: options.useEnv,
      randomize: options.randomize,
    });

    const input: PutObjectCommandInput = {
      Bucket: this.bucket,
      Key: key,
      Body: buffer,
      ContentType: options.contentType,
    };

    await this.s3.send(new PutObjectCommand(input));

    return key;
  }

  /**
   * Download object as buffer (used by workers)
   */
  async getObjectBuffer(key: string): Promise<Buffer> {
    const res = await this.s3.send(
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
    );

    const stream = res.Body as Readable;

    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      stream.on("data", (chunk: Buffer) => chunks.push(chunk));
      stream.on("error", reject);
      stream.on("end", () => resolve(Buffer.concat(chunks)));
    });
  }

  /**
   * Promote files from tmp folder to permanent folder
   */
  async promoteFolder(tmpPrefix: string, finalPrefix: string) {
    const tmpFull = this.prefix(tmpPrefix);
    const finalFull = this.prefix(finalPrefix);

    const list = await this.s3.send(
      new ListObjectsV2Command({
        Bucket: this.bucket,
        Prefix: tmpFull,
      }),
    );

    if (!list.Contents || list.Contents.length === 0) return;

    for (const obj of list.Contents) {
      if (!obj.Key) continue;

      const newKey = obj.Key.replace(tmpFull, finalFull);

      await this.s3.send(
        new CopyObjectCommand({
          Bucket: this.bucket,
          CopySource: `${this.bucket}/${obj.Key}`,
          Key: newKey,
        }),
      );

      await this.s3.send(
        new DeleteObjectCommand({
          Bucket: this.bucket,
          Key: obj.Key,
        }),
      );
    }
  }

  /**
   * Delete folder and all files inside
   */
  async deleteFolder(prefix: string) {
    const fullPrefix = this.prefix(prefix);

    const list = await this.s3.send(
      new ListObjectsV2Command({
        Bucket: this.bucket,
        Prefix: fullPrefix,
      }),
    );

    if (!list.Contents || list.Contents.length === 0) return;

    for (const obj of list.Contents) {
      if (!obj.Key) continue;

      await this.s3.send(
        new DeleteObjectCommand({
          Bucket: this.bucket,
          Key: obj.Key,
        }),
      );
    }
  }

  /* ============================================================
     INTERNAL HELPERS
  ============================================================ */

  private validateImage(file: File) {
    if (!this.allowedMimeTypes.has(file.mimetype)) {
      throw new BadRequestException(
        "Unsupported file type. Allowed: jpg, jpeg, png, webp, avif",
      );
    }
  }

  private getExtensionFromMime(mimetype: string): string {
    const ext = this.allowedMimeTypes.get(mimetype);
    if (!ext) {
      throw new BadRequestException("Unsupported file type");
    }
    return ext;
  }

  private constructKey({
    folder,
    filename,
    useEnv = true,
    randomize = true,
  }: KeyOptions): string {
    const finalName = randomize
      ? `${uuid().replace(/-/g, "").slice(0, 16)}-${filename}`
      : filename;

    let key = `${folder}/${finalName}`;

    if (useEnv) {
      key = `${this.envPrefix}/${key}`;
    }

    return key;
  }

  private prefix(path: string) {
    return `${this.envPrefix}/${path}`;
  }
}
