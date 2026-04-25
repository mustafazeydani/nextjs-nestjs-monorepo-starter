import { env } from "./env";

export const appConfig = {
  nodeEnv: env.NODE_ENV,
  databaseUrl: env.DATABASE_URL,
  appEncryptionKey: env.APP_ENCRYPTION_KEY,
};
