import process from "node:process";
import { registerAs } from "@nestjs/config";
import { z } from "zod";
import type { AuthConfig } from "./auth-config.type";

const EnvSchema = z
  .object({
    BETTER_AUTH_SECRET: z.string().min(32).optional(),
    BETTER_AUTH_URL: z.string().url().optional(),
    AUTH_SECRET: z.string().min(32).optional(),
    BASIC_AUTH_USERNAME: z.string().min(1),
    BASIC_AUTH_PASSWORD: z.string().min(1),
  })
  .refine((env) => env.BETTER_AUTH_SECRET || env.AUTH_SECRET, {
    message: "BETTER_AUTH_SECRET or AUTH_SECRET is required",
    path: ["BETTER_AUTH_SECRET"],
  });

function parseEnv() {
  const result = EnvSchema.safeParse(process.env);

  if (!result.success) {
    // biome-ignore lint/suspicious/noConsole: Startup should fail loudly on invalid env.
    console.error("Invalid auth environment variables");
    // biome-ignore lint/suspicious/noConsole: Startup should fail loudly on invalid env.
    console.error(z.treeifyError(result.error));
    throw new Error("Invalid auth environment variables");
  }

  return result.data;
}

export function getConfig(): AuthConfig {
  const env = parseEnv();
  const authSecret = env.BETTER_AUTH_SECRET ?? env.AUTH_SECRET;

  if (!authSecret) {
    throw new Error("BETTER_AUTH_SECRET or AUTH_SECRET is required");
  }

  return {
    authSecret,
    authUrl: env.BETTER_AUTH_URL,
    basicAuth: {
      username: env.BASIC_AUTH_USERNAME,
      password: env.BASIC_AUTH_PASSWORD,
    },
  };
}

export default registerAs<AuthConfig>("auth", () => {
  // biome-ignore lint/suspicious/noConsole: Helpful while bootstrapping config.
  console.info("Registering AuthConfig from environment variables");
  return getConfig();
});
