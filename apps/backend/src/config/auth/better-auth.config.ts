import type { ConfigService } from "@nestjs/config";
import { CONSTANTS } from "@repo/constants";
import { prisma } from "@repo/prisma";
import type {
  BetterAuthOptions,
  BetterAuthPlugin,
  betterAuth,
} from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError } from "better-auth/api";
import {
  admin as adminPlugin,
  openAPI,
  organization as organizationPlugin,
  twoFactor,
} from "better-auth/plugins";
import type { AccessControl } from "better-auth/plugins/access";
import { v4 as uuid } from "uuid";
import { AuthService } from "@/auth/auth.service";
import type { AppConfig } from "@/config/app/app-config.type";
import type { GlobalConfig } from "@/config/config.type";
import type { CacheService } from "@/shared/cache/cache.service";
import {
  organizationAccessControl,
  organizationRoles,
} from "./organization-access-control";
import { systemAccessControl, systemRoles } from "./system-access-control";

type SyntheticUserParams = {
  coreFields: Record<string, unknown>;
  additionalFields: Record<string, unknown>;
  id: string;
};

function addOriginVariants(origin: string) {
  const variants = [origin];

  if (origin.startsWith("http://localhost")) {
    variants.push(origin.replace("http://localhost", "http://127.0.0.1"));
  }

  if (origin.startsWith("https://")) {
    variants.push(origin.replace("https://", "https://www."));
  }

  return variants;
}

function normalizeOrigin(origin: string) {
  if (origin === "*") return null;

  try {
    return new URL(origin).origin;
  } catch {
    return null;
  }
}

function getTrustedOrigins(
  appConfig: Pick<AppConfig, "clientUrl" | "corsOrigin">,
) {
  const configuredOrigins = Array.isArray(appConfig.corsOrigin)
    ? appConfig.corsOrigin
    : [];
  const origins = [appConfig.clientUrl, ...configuredOrigins].flatMap(
    addOriginVariants,
  );

  return Array.from(
    new Set(
      origins
        .map(normalizeOrigin)
        .filter((origin): origin is string => Boolean(origin)),
    ),
  );
}

/**
 * Better Auth Configuration
 * Visit https://www.better-auth.com/docs/reference/options to see full options
 * Visit `/api/auth/reference` to see all the API references integrated in this better auth instance
 */
export function getConfig({
  configService,
  cacheService,
  authService,
}: {
  configService: ConfigService<GlobalConfig>;
  cacheService: CacheService;
  authService: AuthService;
}) {
  const appConfig = configService.getOrThrow("app", { infer: true });
  const authConfig = configService.getOrThrow("auth", { infer: true });

  return {
    appName: appConfig.name,
    secret: authConfig.authSecret,
    baseURL: authConfig.authUrl ?? appConfig.url,
    basePath: "/api/auth",
    plugins: [
      adminPlugin({
        ac: systemAccessControl as unknown as AccessControl,
        roles: systemRoles as unknown as Record<string, never>,
        defaultRole: "user",
        adminRoles: ["admin", "super_admin"],
      }) as unknown as BetterAuthPlugin,
      organizationPlugin({
        ac: organizationAccessControl as unknown as AccessControl,
        roles: organizationRoles as unknown as Record<string, never>,
        allowUserToCreateOrganization: true,
        creatorRole: "owner",
        invitationExpiresIn: 60 * 60 * 24 * 7,
        cancelPendingInvitationsOnReInvite: true,
        dynamicAccessControl: {
          enabled: true,
        },
        requireEmailVerificationOnInvitation: false,
      }) as unknown as BetterAuthPlugin,
      twoFactor(),
      openAPI({
        disableDefaultReference: true,
      }),
    ],
    database: prismaAdapter(prisma, {
      provider: "postgresql",
      transaction: true,
      debugLogs: false,
    }),
    emailAndPassword: {
      enabled: true,
      autoSignIn: false,
      requireEmailVerification: false,
      customSyntheticUser: ({
        coreFields,
        additionalFields,
        id,
      }: SyntheticUserParams) => ({
        ...coreFields,
        role: "user",
        banned: false,
        banReason: null,
        banExpires: null,
        twoFactorEnabled: false,
        ...additionalFields,
        id,
      }),

      sendResetPassword: async ({ url, user }) => {
        try {
          await authService.resetPassword({ url, userId: user.id });
          // biome-ignore lint/suspicious/noExplicitAny: error handling requires any type
        } catch (error: any) {
          throw new APIError(error.status, {
            status: error.status,
            message: error.message,
          });
        }
      },
    } as NonNullable<BetterAuthOptions["emailAndPassword"]> & {
      customSyntheticUser: (
        params: SyntheticUserParams,
      ) => Record<string, unknown>;
    },
    user: {
      additionalFields: {
        accountType: {
          type: "string",
        },
        onboardingStatus: {
          type: "string",
        },
        onboardingStep: {
          type: "string",
        },
      },
    },
    session: {
      freshAge: 0, // We perform every sensitive operation via our own API so this is irrelevant.
      storeSessionInDatabase: true,
    },
    hooks: {},
    trustedOrigins: getTrustedOrigins(appConfig),
    advanced: {
      database: {
        generateId() {
          return uuid();
        },
      },
      cookiePrefix: CONSTANTS.COOKIE_PREFIX,
    },
    // Use Redis for storing sessions
    secondaryStorage: {
      get: async (key) => {
        return (
          (await cacheService.get({ key: "AccessToken", args: [key] })) ?? null
        );
      },
      set: async (key, value, ttl) => {
        await cacheService.set(
          { key: "AccessToken", args: [key] },
          value,
          ttl
            ? {
                ttl: ttl * 1000,
              }
            : {},
        );
      },
      delete: async (key) => {
        await cacheService.delete({ key: "AccessToken", args: [key] });
      },
    },
  } satisfies BetterAuthOptions;
}

export type Auth = ReturnType<typeof betterAuth<ReturnType<typeof getConfig>>>;
export type Session = Auth["$Infer"]["Session"];
