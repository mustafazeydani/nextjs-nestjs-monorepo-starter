import { QUEUE_NAMES } from "@repo/queue-config";
import { QueueEvents } from "bullmq";
import { appConfig } from "@/config";
import { logger } from "@/lib/logger";
import { redisClient } from "@/lib/redis";

// Create a QueueEvents instance for the email queue
const emailQueueEvents = new QueueEvents(QUEUE_NAMES.EMAIL, {
  prefix: `${appConfig.appPrefix}:bull`,
  connection: redisClient,
});

// Listen for 'added' event
emailQueueEvents.on("added", ({ jobId, name }) => {
  logger.debug(`Job ${jobId} of type ${name} has been added to the queue.`);
});

// Listen for 'waiting' event
emailQueueEvents.on("waiting", ({ jobId }) => {
  logger.debug(`Job ${jobId} is waiting`);
});

export { emailQueueEvents };
