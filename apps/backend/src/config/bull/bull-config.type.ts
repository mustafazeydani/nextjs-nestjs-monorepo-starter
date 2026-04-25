import type { JobsOptions } from "bullmq";
import type { RedisConfig } from "@/config/redis/redis-config.type";

export type BullConfig = {
  prefix: string;
  redis: RedisConfig;
  defaultJobOptions: JobsOptions;
};
