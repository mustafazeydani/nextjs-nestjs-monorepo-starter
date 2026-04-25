import process from "node:process";
import { registerAs } from "@nestjs/config";
import { stringToBoolCodec, stringToIntCodec } from "@repo/schemas";
import { z } from "zod";
import { getConfig as getAppConfig } from "@/config/app/app.config";
import redisConfig from "@/config/redis/redis.config";
import type { RedisConfig } from "@/config/redis/redis-config.type";
import type { BullConfig } from "./bull-config.type";

export const BULL_BOARD_PATH = "/queues";

const EnvSchema = z.object({
  QUEUE_REMOVE_ON_COMPLETE: stringToBoolCodec.optional(),
  QUEUE_REMOVE_ON_FAIL: stringToBoolCodec.optional(),
  QUEUE_FAILED_RETRY_ATTEMPTS: stringToIntCodec.optional(),
});

function parseEnv() {
  const result = EnvSchema.safeParse(process.env);

  if (!result.success) {
    // biome-ignore lint/suspicious/noConsole: Startup validation failures should print structured details before throwing.
    console.error(z.treeifyError(result.error));
    throw new Error("Invalid Bull environment variables");
  }

  return result.data;
}

export function getConfig(): BullConfig {
  const env = parseEnv();
  const appPrefix = getAppConfig().appPrefix;

  return {
    prefix: `${appPrefix}:bull`,
    redis: redisConfig() as RedisConfig,
    defaultJobOptions: {
      removeOnComplete: env.QUEUE_REMOVE_ON_COMPLETE ?? false,
      removeOnFail: env.QUEUE_REMOVE_ON_FAIL ?? false,
      attempts: env.QUEUE_FAILED_RETRY_ATTEMPTS ?? 0,
      backoff: {
        type: "exponential",
        delay: 1000,
      },
    },
  };
}

export default registerAs<BullConfig>("queue", () => {
  // biome-ignore lint/suspicious/noConsole: Startup config registration is intentionally logged.
  console.info("Registering BullConfig from environment variables");
  return getConfig();
});
