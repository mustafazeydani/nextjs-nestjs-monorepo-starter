import { ALL_JOBS, QUEUE_NAMES } from "@repo/queue-config";
import type { FileJob } from "@repo/queue-config/types";
import { Worker, type WorkerOptions } from "bullmq";
import { appConfig } from "@/config";
import { logger } from "@/lib/logger";
import { redisClient } from "@/lib/redis";
import { imageProcessingService } from "./file.service";

const FILE_JOBS = ALL_JOBS.FILE;

// Worker options
const workerOptions: WorkerOptions = {
  concurrency: 2,
  drainDelay: 300,
  stalledInterval: 300000,
  removeOnComplete: {
    age: 86400,
    count: 100,
  },
  prefix: `${appConfig.appPrefix}:bull`,
  connection: redisClient,
};

export const fileProcessor = new Worker(
  QUEUE_NAMES.FILE,
  async (job: FileJob) => {
    logger.debug(`Processing job ${job.id} of type ${job.name}.`);
    switch (job.name) {
      case FILE_JOBS.PROCESS_IMAGE:
        return imageProcessingService.processImage(
          job.data.tempKey,
          job.data.uploadId,
          job.data.type,
        );

      case FILE_JOBS.CLEANUP_UPLOAD:
        return imageProcessingService.cleanupUpload(
          job.data.uploadId,
          job.data.type,
        );

      case FILE_JOBS.CLEANUP_TEMP_FILES:
        logger.info(`Cleanup temp files job - not yet implemented`);
        return;

      default: {
        const _exhaustive: never = job;
        logger.warn(`Unknown job type: ${(_exhaustive as FileJob).name}`);
        throw new Error(`Unknown job type: ${(_exhaustive as FileJob).name}`);
      }
    }
  },
  { ...workerOptions },
);

// Event handlers
fileProcessor.on("completed", (job) => {
  logger.info(`File job completed: ${job.id} (${job.name})`);
});

fileProcessor.on("failed", (job, err) => {
  logger.error({ err }, `File job failed: ${job?.id} (${job?.name})`);
});

fileProcessor.on("error", (err) => {
  logger.error({ err }, "File processor error");
});
