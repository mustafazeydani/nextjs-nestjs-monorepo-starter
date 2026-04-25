import { ThrottlerStorageRedisService } from "@nest-lab/throttler-storage-redis";
import type { ConfigService } from "@nestjs/config";
import { Redis } from "ioredis";
import type { GlobalConfig } from "@/config/config.type";
import { RedisConnectionsService } from "@/shared/redis/redis-connections.service";

async function useThrottlerFactory(
  config: ConfigService<GlobalConfig>,
  redisConnectionsService: RedisConnectionsService,
) {
  const redis = new Redis(config.getOrThrow("redis"));
  redisConnectionsService.register(() => redis.disconnect());

  return {
    throttlers: [
      {
        ttl: config.getOrThrow("throttler.ttl", { infer: true }),
        limit: config.getOrThrow("throttler.limit", { infer: true }),
      },
    ],
    storage: new ThrottlerStorageRedisService(redis),
  };
}

export default useThrottlerFactory;
