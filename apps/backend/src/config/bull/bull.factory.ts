import type { BullRootModuleOptions } from "@nestjs/bullmq";
import type { ConfigService } from "@nestjs/config";
import type { GlobalConfig } from "@/config/config.type";

async function useBullFactory(
  configService: ConfigService<GlobalConfig>,
): Promise<BullRootModuleOptions> {
  const config = configService.getOrThrow("queue", { infer: true });
  return {
    prefix: config.prefix,
    defaultJobOptions: config.defaultJobOptions,
    connection: {
      host: configService.getOrThrow("redis.host", {
        infer: true,
      }),
      port: configService.getOrThrow("redis.port", {
        infer: true,
      }),
      password: configService.getOrThrow("redis.password", {
        infer: true,
      }),
      tls: configService.get("redis.tls", { infer: true }),
    },
  };
}

export default useBullFactory;
