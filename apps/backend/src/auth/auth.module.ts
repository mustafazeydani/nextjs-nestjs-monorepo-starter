import { type DynamicModule, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AuthModule as BetterAuthModule } from "@thallesp/nestjs-better-auth";
import { betterAuth } from "better-auth";
import { getConfig } from "@/config/auth/better-auth.config";
import type { GlobalConfig } from "@/config/config.type";
import { EmailQueueModule } from "@/queues/email/email.module";
import { CacheModule } from "@/shared/cache/cache.module";
import { CacheService } from "@/shared/cache/cache.service";
import { AuthService } from "./auth.service";

@Module({
  imports: [CacheModule, EmailQueueModule],
  providers: [AuthService],
  exports: [AuthService, CacheModule],
})
class BetterAuthDependenciesModule {}

@Module({})
// biome-ignore lint/complexity/noStaticOnlyClass: Nest uses this class as a dynamic module factory.
export class AuthModule {
  static forRootAsync(): DynamicModule {
    const authModule = BetterAuthModule.forRootAsync({
      imports: [BetterAuthDependenciesModule],
      inject: [ConfigService, CacheService, AuthService],
      useFactory: (
        configService: ConfigService<GlobalConfig>,
        cacheService: CacheService,
        authService: AuthService,
      ) => ({
        auth: betterAuth(
          getConfig({
            configService,
            cacheService,
            authService,
          }),
        ),
        bodyParser: {
          json: { limit: "2mb" },
          urlencoded: { limit: "2mb", extended: true },
          rawBody: true,
        },
      }),
    });

    return {
      module: AuthModule,
      imports: [authModule],
      exports: [authModule],
    };
  }
}
