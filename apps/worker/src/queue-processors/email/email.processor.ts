import { ALL_JOBS, QUEUE_NAMES } from "@repo/queue-config";
import type { EmailJob } from "@repo/queue-config/types";
import { Worker, type WorkerOptions } from "bullmq";
import { appConfig } from "@/config";
import { logger } from "@/lib/logger";
import { redisClient } from "@/lib/redis";
import { emailQueueService } from "./email.service";

const EMAIL_JOBS = ALL_JOBS.EMAIL;

// Worker options
const workerOptions: WorkerOptions = {
  concurrency: 1,
  drainDelay: 300,
  stalledInterval: 300000,
  removeOnComplete: {
    age: 86400,
    count: 100,
  },
  limiter: {
    max: 1,
    duration: 150,
  },
  prefix: `${appConfig.appPrefix}:bull`,
  connection: redisClient,
};

export const emailProcessor = new Worker(
  QUEUE_NAMES.EMAIL,
  async (job: EmailJob) => {
    logger.debug(`Processing job ${job.id} of type ${job.name}.`);
    switch (job.name) {
      case EMAIL_JOBS.RESET_PASSWORD:
        if ("userId" in job.data) {
          return await emailQueueService.resetPassword(job.data);
        }
        break;
      default:
        throw new Error("Unexpected job error");
    }
  },
  workerOptions,
);

// Event listeners for logging
emailProcessor.on("active", (job) => {
  logger.debug(`Job ${job.id} is now active`);
});

emailProcessor.on("progress", (job, progress) => {
  logger.debug(`Job ${job.id} is ${progress}% complete`);
});

emailProcessor.on("completed", (job) => {
  logger.debug(`Job ${job.id} has been completed`);
});

emailProcessor.on("failed", (job, err) => {
  if (job) {
    logger.error(`Job ${job.id} has failed with reason: ${err.message}`);
  } else {
    logger.error(`A job has failed with reason: ${err.message}`);
  }
  if (err.stack) logger.error(err.stack);
});

emailProcessor.on("stalled", (jobId) => {
  logger.error(`Job ${jobId} has been stalled`);
});

emailProcessor.on("error", (err) => {
  logger.error(`Worker error: ${err.message}`);
  if (err.stack) logger.error(err.stack);
});
