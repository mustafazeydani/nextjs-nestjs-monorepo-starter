import type { INestApplication } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { apiReference } from "@scalar/nestjs-api-reference";
import { AuthService as BetterAuthNestService } from "@thallesp/nestjs-better-auth";
import type { FastifyInstance } from "fastify";
import { cleanupOpenApiDoc } from "nestjs-zod";
import type { Auth } from "@/config/auth/better-auth.config";
import type { GlobalConfig } from "@/config/config.type";

export const DOCS_PATH = "/docs";
export const JSON_DOCS_PATH = "/docs.json";
export const AUTH_DOCS_PATH = "/auth.docs.json";

type OpenApiReferenceObject = {
  $ref: string;
};

type OpenApiParameterObject = {
  name: string;
  in: string;
  required?: boolean;
  schema?: {
    type: string;
  };
};

type OpenApiOperationObject = {
  operationId?: string;
};

type OpenApiPathItemObject = {
  parameters?: Array<OpenApiParameterObject | OpenApiReferenceObject>;
  get?: OpenApiOperationObject;
  post?: OpenApiOperationObject;
};

type OpenApiDocumentWithPaths = {
  paths?: Record<string, OpenApiPathItemObject>;
};

function isOpenApiParameterObject(
  parameter: OpenApiParameterObject | OpenApiReferenceObject,
): parameter is OpenApiParameterObject {
  return "name" in parameter;
}

function applyBetterAuthOpenApiFixes(schema: unknown) {
  const openApiSchema = schema as OpenApiDocumentWithPaths;
  const callbackPath = openApiSchema.paths?.["/callback/{id}"];
  const getSessionPath = openApiSchema.paths?.["/get-session"];

  if (getSessionPath?.post?.operationId === "getSession") {
    getSessionPath.post.operationId = "getSessionPost";
  }

  if (callbackPath) {
    callbackPath.parameters = [
      ...(callbackPath.parameters ?? []).filter((parameter) => {
        if (!isOpenApiParameterObject(parameter)) {
          return true;
        }

        return parameter.name !== "id" || parameter.in !== "path";
      }),
      {
        name: "id",
        in: "path",
        required: true,
        schema: {
          type: "string",
        },
      },
    ];
  }

  return schema;
}

function setupBetterAuthOpenApiSchemaRoute(app: INestApplication) {
  const authService = app.get(BetterAuthNestService<Auth>);
  const fastify = app.getHttpAdapter().getInstance() as FastifyInstance;

  fastify.get(AUTH_DOCS_PATH, async (_request, reply) => {
    const schema = applyBetterAuthOpenApiFixes(
      await authService.api.generateOpenAPISchema(),
    );

    return reply
      .type("application/json")
      .header("cache-control", "no-store")
      .send(schema);
  });
}

function setupSwagger(app: INestApplication) {
  const configService = app.get(ConfigService<GlobalConfig>);
  const appName = configService.getOrThrow("app.name", { infer: true });

  const config = new DocumentBuilder()
    .setTitle(appName)
    .setVersion("1.0")
    .addBearerAuth()
    .setOpenAPIVersion("3.1.1")
    .addApiKey({ type: "apiKey", name: "Api-Key", in: "header" }, "Api-Key")
    .addServer(
      configService.getOrThrow("app.url", { infer: true }),
      "Development",
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("swagger-ui", app, cleanupOpenApiDoc(document), {
    customSiteTitle: appName,
    swaggerUiEnabled: false,
    jsonDocumentUrl: JSON_DOCS_PATH,
  });

  setupBetterAuthOpenApiSchemaRoute(app);

  app.use(
    DOCS_PATH,
    apiReference({
      title: `${appName} API Reference`,
      sources: [
        {
          url: JSON_DOCS_PATH,
          title: "API Documentation",
          default: true,
        },
        {
          url: AUTH_DOCS_PATH,
          title: "Authentication API",
        },
      ],
      withFastify: true,
    }),
  );
}

export default setupSwagger;
