import IORedis from "ioredis";
import { appConfig } from "@/config";

export const redisClient = new IORedis({
  ...appConfig.redis,
  maxRetriesPerRequest: null,
});
