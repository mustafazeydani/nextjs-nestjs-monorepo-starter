import process from "node:process";
import { registerAs } from "@nestjs/config";
import { seconds } from "@nestjs/throttler";
import { stringToBoolCodec, stringToIntCodec } from "@repo/schemas";
import { z } from "zod";
import type { ThrottlerConfig } from "./throttler-config.type";

const EnvSchema = z.object({
  THROTTLER_ENABLED: stringToBoolCodec.optional(),
  THROTTLER_LIMIT: stringToIntCodec.optional(),
  THROTTLER_TTL: stringToIntCodec.optional(),
});

function parseEnv() {
  const result = EnvSchema.safeParse(process.env);

  if (!result.success) {
    // biome-ignore lint/suspicious/noConsole: Startup validation failures should print structured details before throwing.
    console.error(z.treeifyError(result.error));
    throw new Error("Invalid Throttler environment variables");
  }

  return result.data;
}

export function getConfig(): ThrottlerConfig {
  const env = parseEnv();
  const enabled = env.THROTTLER_ENABLED ?? false;

  return {
    enabled,
    limit: env.THROTTLER_LIMIT ?? 0,
    ttl: enabled ? seconds(env.THROTTLER_TTL ?? 0) : 0,
  };
}

export default registerAs<ThrottlerConfig>("throttler", () => {
  // biome-ignore lint/suspicious/noConsole: Startup config registration is intentionally logged.
  console.info("Registering ThrottlerConfig from environment variables");
  return getConfig();
});
