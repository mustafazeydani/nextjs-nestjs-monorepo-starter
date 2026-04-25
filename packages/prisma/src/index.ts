import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { appConfig } from "./config";
import { PrismaClient } from "./generated/prisma-client/client";
import { decryptString, encryptString } from "./utils/encryption";

declare global {
  // eslint-disable-next-line no-var
  var __prisma: ReturnType<typeof createClient> | undefined;
}

// Prisma 7 requires driver adapters; use pg Pool + PrismaPg
const pool = new pg.Pool({
  connectionString: appConfig.databaseUrl,
  application_name: "receipts-api",
  max: 20, // Increase from default 10 to handle more concurrent connections
  idleTimeoutMillis: 45000, // Allow longer idle time for transaction completion
  connectionTimeoutMillis: 5000, // Give more time to acquire a connection
});

const encryptedAccountFields = [
  "accessToken",
  "refreshToken",
  "idToken",
] as const;

const encryptAccountData = <T>(data: T): T => {
  const next: Record<string, unknown> = {
    ...(data as Record<string, unknown>),
  };
  for (const field of encryptedAccountFields) {
    if (next[field]) {
      next[field] = encryptString(String(next[field]));
    }
  }
  return next as T;
};

const decryptAccountField = (value: string | null | undefined) => {
  if (!value) return value;
  return decryptString(value);
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const encryptAccountPayload = (value: unknown) =>
  isRecord(value) ? encryptAccountData(value) : value;

const decryptAccountResult = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(decryptAccountResult);
  }

  if (!isRecord(value)) {
    return value;
  }

  const next: Record<string, unknown> = { ...value };

  if (typeof next.accessToken === "string") {
    next.accessToken = decryptAccountField(next.accessToken);
  }

  if (typeof next.refreshToken === "string") {
    next.refreshToken = decryptAccountField(next.refreshToken);
  }

  if (typeof next.idToken === "string") {
    next.idToken = decryptAccountField(next.idToken);
  }

  return next;
};

const createClient = () => {
  const baseClient = new PrismaClient({
    adapter: new PrismaPg(pool),
    transactionOptions: {
      timeout: 30000, // 30 seconds timeout for transactions (default is 5 seconds)
    },
  });

  return baseClient.$extends({
    query: {
      async $allOperations({ model, operation, args, query }) {
        if (model === "Account" && isRecord(args)) {
          switch (operation) {
            case "create":
            case "update":
            case "updateMany":
              if ("data" in args) {
                args.data = encryptAccountPayload(args.data);
              }
              break;
            case "upsert":
              if ("create" in args) {
                args.create = encryptAccountPayload(args.create);
              }
              if ("update" in args) {
                args.update = encryptAccountPayload(args.update);
              }
              break;
            case "createMany":
              if ("data" in args) {
                args.data = Array.isArray(args.data)
                  ? args.data.map(encryptAccountPayload)
                  : encryptAccountPayload(args.data);
              }
              break;
          }
        }

        const result = await query(args);

        if (model === "Account") {
          return decryptAccountResult(result);
        }

        return result;
      },
    },
  });
};

const prismaClient = globalThis.__prisma ?? createClient();

if (appConfig.nodeEnv !== "production") {
  globalThis.__prisma = prismaClient;
}

export const prisma = prismaClient;
export async function closePrismaPool() {
  await pool.end();
}
export * as zodSchemas from "./generated/zod/schemas";
