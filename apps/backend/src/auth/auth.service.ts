import { InjectQueue } from "@nestjs/bullmq";
import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ALL_JOBS, QUEUE_NAMES } from "@repo/queue-config";
import type { EmailQueue } from "@repo/queue-config/types";
import type { GlobalConfig } from "@/config/config.type";
import { CACHE_TTL_MS } from "@/constants/cache.constants";
import { CacheService } from "@/shared/cache/cache.service";
import type { CacheParam } from "@/shared/cache/cache.type";

/**
 * NOTE: This service is for handling auth related tasks outside of Better Auth.
 * You cannot import better auth instance from `better-auth.service.ts` here since we already use this service to create Better Auth instance and will cause a circular loop.
 */
@Injectable()
export class AuthService {
  constructor(
    private configService: ConfigService<GlobalConfig>,
    @InjectQueue(QUEUE_NAMES.EMAIL)
    private readonly emailQueue: EmailQueue,
    private readonly cacheService: CacheService,
  ) {}

  async resetPassword({ url, userId }: { url: string; userId: string }) {
    // Rate limited to 1 email per 30 seconds
    const cacheKey: CacheParam = {
      key: "ResetPasswordMailLastSentAt",
      args: [userId],
    };
    const remainingTtl = await this.cacheService.getTtl(cacheKey);
    if (!(remainingTtl == null) && remainingTtl !== 0) {
      throw new HttpException(
        `Too many requests. Please wait ${Math.floor(remainingTtl / 1000)} seconds before sending again.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    await this.emailQueue.add(ALL_JOBS.EMAIL.RESET_PASSWORD, {
      url,
      userId,
    });
    await this.cacheService.set(cacheKey, +Date.now(), {
      ttl: CACHE_TTL_MS.AUTH_MAIL_RATE_LIMIT,
    });
  }

  /**
   * Creates a basic auth username:password header that you can pass for API that is protected behind `basicAuthMiddleware`
   */
  createBasicAuthHeaders() {
    const username = this.configService.getOrThrow("auth.basicAuth.username", {
      infer: true,
    });
    const password = this.configService.getOrThrow("auth.basicAuth.password", {
      infer: true,
    });
    const base64Credential = Buffer.from(`${username}:${password}`).toString(
      "base64",
    );
    return {
      Authorization: `Basic ${base64Credential}`,
    };
  }
}
