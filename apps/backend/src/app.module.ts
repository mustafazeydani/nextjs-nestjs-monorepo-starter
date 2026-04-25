import "./config/load-env";
import { FastifyAdapter } from "@bull-board/fastify";
import { BullBoardModule } from "@bull-board/nestjs";
import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_FILTER, APP_INTERCEPTOR } from "@nestjs/core";
import { ThrottlerModule } from "@nestjs/throttler";
import { GracefulShutdownModule } from "nestjs-graceful-shutdown";
import {
  AcceptLanguageResolver,
  HeaderResolver,
  I18nModule,
  QueryResolver,
} from "nestjs-i18n";
import { LoggerModule } from "nestjs-pino";
import { ZodSerializerInterceptor, ZodValidationPipe } from "nestjs-zod";
import { ApiModule } from "./api/api.module";
import { AuthModule } from "./auth/auth.module";
import appConfig from "./config/app/app.config";
import authConfig from "./config/auth/auth.config";
import awsConfig from "./config/aws/aws.config";
import bullConfig, { BULL_BOARD_PATH } from "./config/bull/bull.config";
import { default as useBullFactory } from "./config/bull/bull.factory";
import redisConfig from "./config/redis/redis.config";
import throttlerConfig from "./config/throttler/throttler.config";
import useThrottlerFactory from "./config/throttler/throttler.factory";
import { GlobalHttpExceptionFilter } from "./exception-filters/http-exception.filter";
import { ZodValidationExceptionFilter } from "./exception-filters/zod-validation-exception.filter";
import useI18nFactory from "./i18n/i18n.factory";
import { CacheModule as CacheManagerModule } from "./shared/cache/cache.module";
import { PrismaModule } from "./shared/prisma/prisma.module";
import { RedisConnectionsModule } from "./shared/redis/redis-connections.module";
import { RedisConnectionsService } from "./shared/redis/redis-connections.service";
import { default as useLoggerFactory } from "./tools/logger/logger-factory";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: true,
      load: [
        appConfig,
        redisConfig,
        authConfig,
        bullConfig,
        throttlerConfig,
        awsConfig,
      ],
    }),
    GracefulShutdownModule.forRoot({
      cleanup: (..._args) => {
        // Replace with a logger or remove for production
        // Example: logger.warn("App shutting down...", ...args);
      },
    }),
    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: useLoggerFactory,
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: useBullFactory,
    }),
    CacheManagerModule,
    RedisConnectionsModule,
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule, RedisConnectionsModule],
      inject: [ConfigService, RedisConnectionsService],
      useFactory: useThrottlerFactory,
    }),
    BullBoardModule.forRoot({
      route: BULL_BOARD_PATH,
      adapter: FastifyAdapter,
    }),
    I18nModule.forRootAsync({
      resolvers: [
        { use: QueryResolver, options: ["lang"] },
        AcceptLanguageResolver,
        new HeaderResolver(["x-lang"]),
      ],
      inject: [ConfigService],
      useFactory: useI18nFactory,
    }),
    PrismaModule, // Temporarily disabled for debugging
    ApiModule,
    AuthModule.forRootAsync(),
  ],
  providers: [
    {
      provide: "APP_PIPE",
      useClass: ZodValidationPipe,
    },
    { provide: APP_INTERCEPTOR, useClass: ZodSerializerInterceptor },
    { provide: APP_FILTER, useClass: GlobalHttpExceptionFilter },
    { provide: APP_FILTER, useClass: ZodValidationExceptionFilter },
  ],
})
export class AppModule {}
