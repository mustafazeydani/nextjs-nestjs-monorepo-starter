import "./config/load-env";
import fastifyCookie from "@fastify/cookie";
import { VersioningType } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from "@nestjs/platform-fastify";
import helmet from "helmet";
import { setupGracefulShutdown } from "nestjs-graceful-shutdown";
import { AppModule } from "./app.module";
import { getConfig as getAppConfig } from "./config/app/app.config";
import type { GlobalConfig } from "./config/config.type";
import type { Environment } from "./constants/app.constants";
import { consoleLoggingConfig } from "./tools/logger/logger-factory";
import setupSwagger from "./tools/swagger/swagger.setup";

function registerMultipartContentParser(app: NestFastifyApplication) {
  const fastify = app.getHttpAdapter().getInstance();

  // fastify-multer still registers bare "multipart", which Fastify 5 rejects.
  if (!fastify.hasContentTypeParser("multipart/form-data")) {
    fastify.addContentTypeParser(
      "multipart/form-data",
      (_request, _payload, done) => {
        done(null);
      },
    );
  }
}

async function bootstrap() {
  type FastifyAdapterOptions = Extract<
    ConstructorParameters<typeof FastifyAdapter>[0],
    { logger?: unknown }
  >;
  const createFastifyLogger = () =>
    consoleLoggingConfig() as unknown as Exclude<
      FastifyAdapterOptions["logger"],
      boolean
    >;
  const envToLogger: Record<`${Environment}`, FastifyAdapterOptions["logger"]> =
    {
      local: createFastifyLogger(),
      development: createFastifyLogger(),
      production: true,
      staging: true,
      test: false,
    } as const;

  const appConfig = getAppConfig();

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      logger: appConfig.appLogging ? envToLogger[appConfig.nodeEnv] : false,
      trustProxy: appConfig.isHttps,
    }),
    {
      bufferLogs: true,
      bodyParser: false,
    },
  );

  const configService = app.get(ConfigService<GlobalConfig>);

  await app.register(fastifyCookie, {
    secret: configService.getOrThrow("auth.authSecret", {
      infer: true,
    }) as string,
  });
  registerMultipartContentParser(app);

  app.setGlobalPrefix("api");

  app.enableVersioning({
    type: VersioningType.URI,
  });

  const env = configService.getOrThrow("app.nodeEnv", { infer: true });

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'", "unpkg.com"],
          styleSrc: [
            "'self'",
            "'unsafe-inline'",
            "cdn.jsdelivr.net",
            "fonts.googleapis.com",
            "unpkg.com",
          ],
          fontSrc: [
            "'self'",
            "fonts.gstatic.com",
            "fonts.googleapis.com",
            "data:",
            "https:",
          ],
          imgSrc: ["'self'", "data:", "cdn.jsdelivr.net"],
          scriptSrc: [
            "'self'",
            "https: 'unsafe-inline'",
            "cdn.jsdelivr.net",
            "'unsafe-eval'",
          ],
          connectSrc: [
            "'self'",
            "localhost:*",
            "http://localhost:*",
            "proxy.scalar.com",
            "api.scalar.com",
          ],
        },
      },
    }),
  );

  if (env !== "production") {
    setupSwagger(app);
  }

  if (env !== "local") {
    setupGracefulShutdown({ app });
  }

  await app.listen({
    port: configService.getOrThrow("app.port", { infer: true }),
    host: "0.0.0.0",
  });

  const httpUrl = await app.getUrl();

  // biome-ignore lint/suspicious/noConsole: The local startup URL is intentionally logged once on boot.
  console.info(`\x1b[34m Server running at ${httpUrl}`);

  return app;
}

void bootstrap();
