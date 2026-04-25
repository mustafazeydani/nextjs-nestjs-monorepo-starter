import type { AuthConfig } from "@/config/auth/auth-config.type";
import type { AwsConfig } from "@/config/aws/aws-config.types";
import type { RedisConfig } from "@/config/redis/redis-config.type";
import type { ThrottlerConfig } from "@/config/throttler/throttler-config.type";
import type { AppConfig } from "./app/app-config.type";
import type { BullConfig } from "./bull/bull-config.type";

export type GlobalConfig = {
  app: AppConfig;
  redis: RedisConfig;
  auth: AuthConfig;
  queue: BullConfig;
  throttler: ThrottlerConfig;
  aws: AwsConfig;
};
