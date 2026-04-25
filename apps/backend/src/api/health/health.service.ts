import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Redis from "ioredis";
import z from "zod";
import type { GlobalConfig } from "@/config/config.type";
import type { Environment } from "@/constants/app.constants";
import { PrismaService } from "@/shared/prisma/prisma.service";
import {
  healthDependencyCheckSchema,
  healthResponseDataSchema,
} from "./health.dto";

type HealthDependencyCheck = z.infer<typeof healthDependencyCheckSchema>;
type HealthResponseData = z.infer<typeof healthResponseDataSchema>;

@Injectable()
export class HealthService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService<GlobalConfig>,
  ) {}

  async getHealth(): Promise<HealthResponseData> {
    const [database, redis] = await Promise.all([
      this.checkDatabase(),
      this.checkRedis(),
    ]);
    const appConfig = this.configService.getOrThrow("app", { infer: true });
    const status =
      database.status === "up" && redis.status === "up" ? "ok" : "error";

    return {
      status,
      app: {
        name: appConfig.name,
        environment: appConfig.nodeEnv as Environment,
        uptimeSeconds: Math.round(process.uptime()),
      },
      checks: {
        database,
        redis,
      },
    };
  }

  private async checkDatabase(): Promise<HealthDependencyCheck> {
    const startedAt = Date.now();

    try {
      await this.prismaService.getClient().$queryRaw`SELECT 1`;

      return {
        status: "up",
        latencyMs: Date.now() - startedAt,
      };
    } catch (error) {
      return {
        status: "down",
        latencyMs: Date.now() - startedAt,
        message: this.getErrorMessage(error, "Database ping failed"),
      };
    }
  }

  private async checkRedis(): Promise<HealthDependencyCheck> {
    const startedAt = Date.now();
    const redisConfig = this.configService.getOrThrow("redis", { infer: true });
    const redis = new Redis({
      host: redisConfig.host,
      port: redisConfig.port,
      password: redisConfig.password,
      tls: redisConfig.tls,
      lazyConnect: true,
      connectTimeout: 3000,
      commandTimeout: 3000,
      enableReadyCheck: false,
      enableOfflineQueue: false,
      maxRetriesPerRequest: 1,
      retryStrategy: () => null,
    });

    try {
      await redis.connect();
      await redis.ping();

      return {
        status: "up",
        latencyMs: Date.now() - startedAt,
      };
    } catch (error) {
      return {
        status: "down",
        latencyMs: Date.now() - startedAt,
        message: this.getErrorMessage(error, "Redis ping failed"),
      };
    } finally {
      redis.disconnect();
    }
  }

  private getErrorMessage(error: unknown, fallbackMessage: string): string {
    if (error instanceof Error && error.message) {
      return error.message;
    }

    return fallbackMessage;
  }
}
