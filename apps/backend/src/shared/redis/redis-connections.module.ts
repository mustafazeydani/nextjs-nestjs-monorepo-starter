import { Global, Module } from "@nestjs/common";
import { RedisConnectionsService } from "./redis-connections.service";

@Global()
@Module({
  providers: [RedisConnectionsService],
  exports: [RedisConnectionsService],
})
export class RedisConnectionsModule {}
