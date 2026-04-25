import { defineConfig, env } from "prisma/config";
import { loadPrismaEnv } from "./src/config/load-env.js";

loadPrismaEnv();

const fallbackDatabaseUrl =
  "postgresql://postgres:postgres@localhost:15432/reciepts-dev";
const canUseFallbackDatabaseUrl =
  process.env.KNIP === "true" || process.argv.includes("generate");

export default defineConfig({
  schema: "prisma/schemas",
  migrations: {
    seed: "prisma/seeders/index.ts",
    path: "prisma/migrations",
  },
  datasource: {
    url:
      process.env.DATABASE_URL ||
      (canUseFallbackDatabaseUrl ? fallbackDatabaseUrl : env("DATABASE_URL")),
  },
});
