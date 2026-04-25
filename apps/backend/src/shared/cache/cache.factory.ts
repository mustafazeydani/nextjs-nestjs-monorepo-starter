import KeyvRedis from "@keyv/redis";
import type { ConfigService } from "@nestjs/config";
import type { GlobalConfig } from "@/config/config.type";
import { RedisConnectionsService } from "@/shared/redis/redis-connections.service";

async function useCacheFactory(
  config: ConfigService<GlobalConfig>,
  redisConnectionsService: RedisConnectionsService,
) {
  const host = config.getOrThrow("redis.host", { infer: true });
  const port = config.getOrThrow("redis.port", { infer: true });
  const password = config.get("redis.password", { infer: true });
  const tls = config.get("redis.tls", { infer: true }) ? "rediss" : "redis";

  const auth = password ? `:${password}@` : "";
  const connectionString = `${tls}://${auth}${host}:${port}`;

  const redisStore = new KeyvRedis(connectionString);
  redisConnectionsService.register(() => redisStore.disconnect(true));

  try {
    return {
      stores: [redisStore],
    };
  } catch (error) {
    // biome-ignore lint/suspicious/noConsole: Cache bootstrap failures should be printed before rethrowing.
    console.error(
      "[CacheFactory] FATAL ERROR - Failed to create Redis store:",
      error,
    );
    throw error;
  }
}

export default useCacheFactory;
