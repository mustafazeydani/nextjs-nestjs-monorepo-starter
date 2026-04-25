import { QUEUE_NAMES } from "@repo/queue-config";
import { QueueEvents } from "bullmq";
import { appConfig } from "@/config";
import { logger } from "@/lib/logger";
import { redisClient } from "@/lib/redis";

// Create a QueueEvents instance for the file queue
const fileQueueEvents = new QueueEvents(QUEUE_NAMES.FILE, {
  prefix: `${appConfig.appPrefix}:bull`,
  connection: redisClient,
});

// Listen for 'added' event
fileQueueEvents.on("added", ({ jobId, name }) => {
  logger.debug(`Job ${jobId} of type ${name} has been added to the queue.`);
});

// Listen for 'waiting' event
fileQueueEvents.on("waiting", ({ jobId }) => {
  logger.debug(`Job ${jobId} is waiting`);
});

export { fileQueueEvents };
