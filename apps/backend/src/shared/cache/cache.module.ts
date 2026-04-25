import { CacheModule as CacheManagerModule } from "@nestjs/cache-manager";
import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { RedisConnectionsModule } from "@/shared/redis/redis-connections.module";
import { RedisConnectionsService } from "@/shared/redis/redis-connections.service";
import useCacheFactory from "./cache.factory";
import { CacheService } from "./cache.service";

@Module({
  imports: [
    CacheManagerModule.registerAsync({
      imports: [ConfigModule, RedisConnectionsModule],
      inject: [ConfigService, RedisConnectionsService],
      useFactory: async (
        configService: ConfigService,
        redisConnectionsService: RedisConnectionsService,
      ) => {
        const result = await useCacheFactory(
          configService,
          redisConnectionsService,
        );
        return result;
      },
    }),
  ],
  providers: [CacheService],
  exports: [CacheService],
})
export class CacheModule {}
