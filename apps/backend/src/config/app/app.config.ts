import { registerAs } from "@nestjs/config";
import { stringToBoolCodec, stringToPortCodec } from "@repo/schemas";
import kebabCase from "lodash/kebabCase";
import z from "zod";
import { Environment, LogService } from "@/constants/app.constants";
import type { AppConfig } from "./app-config.type";

const EnvSchema = z.object({
  NODE_ENV: z.enum(Environment).optional(),
  IS_HTTPS: stringToBoolCodec.optional(),
  APP_NAME: z.string().min(1),
  APP_URL: z.url().optional(),
  APP_PORT: stringToPortCodec.optional(),
  PORT: stringToPortCodec.optional(),
  APP_DEBUG: stringToBoolCodec.optional(),
  APP_FALLBACK_LANGUAGE: z.string().optional(),
  APP_LOGGING: stringToBoolCodec.optional(),
  APP_LOG_LEVEL: z.string().optional(),
  APP_LOG_SERVICE: z.enum(LogService).optional(),
  APP_CORS_ORIGIN: z
    .string()
    .regex(
      /^(true|false|\*|([\w]+:\/\/)?([\w.-]+)(:[0-9]+)?)?(,([\w]+:\/\/)?([\w.-]+)(:[0-9]+)?)*$/,
    )
    .optional(),
  APP_LOCAL_FILE_UPLOAD: stringToBoolCodec.optional(),
  CLIENT_URL: z.url(),
  CDN_DOMAIN: z.url(),
});

function parseEnv() {
  const result = EnvSchema.safeParse(process.env);

  if (!result.success) {
    // biome-ignore lint/suspicious/noConsole: Startup should fail loudly on invalid env.
    console.error("Invalid app environment variables");
    // biome-ignore lint/suspicious/noConsole: Startup should fail loudly on invalid env.
    console.error(z.treeifyError(result.error));
    throw new Error("Invalid app environment variables");
  }

  return result.data;
}

function getCorsOrigin(corsOrigin?: string) {
  if (corsOrigin === "true") return true;
  if (corsOrigin === "*") return "*";
  if (!corsOrigin || corsOrigin === "false") return false;

  const origins = corsOrigin.split(",").map((origin) => origin.trim());

  // Mirror localhost origins to 127.0.0.1 for local browser compatibility.
  const localhostVariants = origins
    .map((origin) =>
      origin.startsWith("http://localhost")
        ? origin.replace("http://localhost", "http://127.0.0.1")
        : origin,
    )
    .filter((origin, index) => origin !== origins[index]);

  origins.push(...localhostVariants);

  const wwwVariants = origins
    .map((origin) =>
      origin.startsWith("https://")
        ? origin.replace("https://", "https://www.")
        : origin,
    )
    .filter((origin, index) => origin !== origins[index]);

  origins.push(...wwwVariants);

  return origins;
}

export function getConfig(): AppConfig {
  const env = parseEnv();
  const port = env.APP_PORT ?? env.PORT ?? 3000;

  return {
    nodeEnv: env.NODE_ENV ?? Environment.Development,
    isHttps: env.IS_HTTPS ?? false,
    name: env.APP_NAME,
    appPrefix: kebabCase(env.APP_NAME),
    url: env.APP_URL ?? `http://localhost:${port}`,
    port,
    debug: env.APP_DEBUG ?? false,
    fallbackLanguage: env.APP_FALLBACK_LANGUAGE ?? "en",
    appLogging: env.APP_LOGGING ?? false,
    logLevel: env.APP_LOG_LEVEL ?? "warn",
    logService: env.APP_LOG_SERVICE ?? LogService.Console,
    corsOrigin: getCorsOrigin(env.APP_CORS_ORIGIN ?? env.CLIENT_URL),
    localFileUpload: env.APP_LOCAL_FILE_UPLOAD ?? false,
    clientUrl: env.CLIENT_URL,
    cdnDomain: env.CDN_DOMAIN,
  };
}

export default registerAs<AppConfig>("app", () => {
  // biome-ignore lint/suspicious/noConsole: Helpful while bootstrapping config.
  console.info("Registering AppConfig from environment variables");
  return getConfig();
});
