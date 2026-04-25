import process from "node:process";
import { registerAs } from "@nestjs/config";
import { stringToBoolCodec, stringToPortCodec } from "@repo/schemas";
import { z } from "zod";
import type { RedisConfig } from "./redis-config.type";

const EnvSchema = z.object({
  REDIS_HOST: z.string().min(1),
  REDIS_PORT: stringToPortCodec.optional(),
  REDIS_PASSWORD: z.string().optional(),
  REDIS_TLS: stringToBoolCodec.optional(),
  REDIS_REJECT_UNAUTHORIZED: stringToBoolCodec.optional(),
  REDIS_CA: z.string().optional(),
  REDIS_KEY: z.string().optional(),
  REDIS_CERT: z.string().optional(),
});

function parseEnv() {
  const result = EnvSchema.safeParse(process.env);

  if (!result.success) {
    // biome-ignore lint/suspicious/noConsole: Startup should fail loudly on invalid env.
    console.error(z.treeifyError(result.error));
    throw new Error("Invalid Redis environment variables");
  }

  return result.data;
}

export function getConfig(): RedisConfig {
  const env = parseEnv();

  return {
    host: env.REDIS_HOST,
    port: env.REDIS_PORT ?? 6379,
    password: env.REDIS_PASSWORD,
    tls: env.REDIS_TLS
      ? {
          rejectUnauthorized: env.REDIS_REJECT_UNAUTHORIZED ?? false,
          ca: env.REDIS_CA ?? undefined,
          key: env.REDIS_KEY ?? undefined,
          cert: env.REDIS_CERT ?? undefined,
        }
      : undefined,
  };
}

export default registerAs<RedisConfig>("redis", () => {
  // biome-ignore lint/suspicious/noConsole: Helpful while bootstrapping config.
  console.info("Registering RedisConfig from environment variables");
  return getConfig();
});
