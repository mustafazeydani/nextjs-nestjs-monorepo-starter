import process from "node:process";
import { registerAs } from "@nestjs/config";
import { z } from "zod";
import type { AwsConfig } from "./aws-config.types";

const EnvSchema = z.object({
  AWS_REGION: z.string().optional(),
  AWS_KEY: z.string().optional(),
  AWS_SECRET: z.string().optional(),
  AWS_S3_BUCKET: z.string().optional(),
});

function parseEnv() {
  const result = EnvSchema.safeParse(process.env);

  if (!result.success) {
    throw new Error("Invalid AWS environment variables");
  }

  return result.data;
}

export function getConfig(): AwsConfig {
  const env = parseEnv();

  return {
    region: env.AWS_REGION,
    accessKey: env.AWS_KEY,
    secretKey: env.AWS_SECRET,
    bucket: env.AWS_S3_BUCKET,
  };
}

export default registerAs<AwsConfig>("aws", () => {
  // biome-ignore lint/suspicious/noConsole: Startup config registration is intentionally logged.
  console.info("Registering AWSConfig from environment variables");
  return getConfig();
});
