import "./load-env";
import z from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .optional()
    .default("development"),
  LOG_LEVEL: z
    .enum(["debug", "info", "warn", "error"])
    .optional()
    .default("info"),
  APP_PREFIX: z.string().optional().default("reciepts-system-worker"),
  DATABASE_URL: z.url(),
  APP_ENCRYPTION_KEY: z.string().min(16),
  REDIS_HOST: z.string(),
  REDIS_TLS: z
    .enum(["true", "false"])
    .optional()
    .default("false")
    .transform((value) => value === "true"),
  REDIS_PORT: z
    .string()
    .default("6379")
    .transform((value) => Number(value)),
  REDIS_PASSWORD: z.string().optional().default(""),
  REDIS_REJECT_UNAUTHORIZED: z
    .enum(["true", "false"])
    .optional()
    .default("false")
    .transform((value) => value === "true"),
  EMAIL_SMTP_HOST: z.string().default("localhost"),
  EMAIL_SMTP_PORT: z
    .string()
    .default("1025")
    .transform((value) => Number(value)),
  EMAIL_SMTP_SECURE: z
    .enum(["true", "false"])
    .optional()
    .default("false")
    .transform((value) => value === "true"),
  EMAIL_SMTP_USER: z.string().optional().default(""),
  EMAIL_SMTP_PASSWORD: z.string().optional().default(""),
  AWS_REGION: z.string().optional().default("eu-central-1"),
  AWS_KEY: z.string().optional().default(""),
  AWS_SECRET: z.string().optional().default(""),
  AWS_S3_BUCKET: z.string().optional().default("reciepts-system.com"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // biome-ignore lint/suspicious/noConsole: Startup should fail loudly on invalid env.
  console.error("Invalid worker environment variables");
  // biome-ignore lint/suspicious/noConsole: Startup should fail loudly on invalid env.
  console.error(z.treeifyError(parsed.error));
  throw new Error("Invalid worker environment variables");
}

export const env = parsed.data;
