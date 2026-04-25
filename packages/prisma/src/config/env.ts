import z from "zod";
import { loadPrismaEnv } from "./load-env";

loadPrismaEnv();

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .optional()
    .default("development"),
  DATABASE_URL: z.url(),
  APP_ENCRYPTION_KEY: z.string().min(16),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // biome-ignore lint/suspicious/noConsole: Prisma should fail fast on invalid env.
  console.error("Invalid Prisma environment variables");
  // biome-ignore lint/suspicious/noConsole: Prisma should fail fast on invalid env.
  console.error(z.treeifyError(parsed.error));
  throw new Error("Invalid Prisma environment variables");
}

export const env = parsed.data;
