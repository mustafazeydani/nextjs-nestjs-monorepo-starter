import "@/config/load-env";
import { logger } from "@/lib/logger";
import { redisClient } from "@/lib/redis";
import { emailProcessor } from "@/queue-processors/email/email.processor";
import { fileProcessor } from "@/queue-processors/file/file.processor";

import "@/queue-processors/email/email.events";
import "@/queue-processors/file/file.events";

logger.info("Worker started and listening for jobs");

// Graceful shutdown
const shutdown = async (signal: string) => {
  logger.info(`Worker shutting down (${signal})`);
  try {
    await emailProcessor.close();
    await fileProcessor.close();
    await redisClient.quit();
  } catch {
    logger.error("Error during graceful shutdown:");
  }
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
