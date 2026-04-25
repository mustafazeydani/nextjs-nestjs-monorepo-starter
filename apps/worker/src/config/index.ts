import { env } from "./env";

export const appConfig = {
  nodeEnv: env.NODE_ENV,
  logLevel: env.LOG_LEVEL,
  appPrefix: env.APP_PREFIX,
  redis: {
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD || undefined,
    tls: env.REDIS_TLS
      ? { rejectUnauthorized: env.REDIS_REJECT_UNAUTHORIZED }
      : undefined,
  },
  mail: {
    host: env.EMAIL_SMTP_HOST,
    port: env.EMAIL_SMTP_PORT,
    secure: env.EMAIL_SMTP_SECURE,
    auth: {
      user: env.EMAIL_SMTP_USER,
      pass: env.EMAIL_SMTP_PASSWORD,
    },
  },
};
