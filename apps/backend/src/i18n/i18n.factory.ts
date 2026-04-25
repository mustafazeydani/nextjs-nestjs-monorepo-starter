import path from "node:path";
import { fileURLToPath } from "node:url";
import { ConfigService } from "@nestjs/config";
import { I18nOptionsWithoutResolvers } from "nestjs-i18n";
import { GlobalConfig } from "@/config/config.type";

const i18nMessagesDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "messages",
);

function useI18nFactory(
  configService: ConfigService<GlobalConfig>,
): I18nOptionsWithoutResolvers {
  const env = configService.get("app.nodeEnv", { infer: true });
  const isLocal = env === "local";
  const isDevelopment = env === "development";
  return {
    fallbackLanguage: configService.getOrThrow("app.fallbackLanguage", {
      infer: true,
    }),
    loaderOptions: {
      path: i18nMessagesDir,
      watch: isLocal || isDevelopment, // watch for changes in development and local environments
    },
    typesOutputPath: path.join(
      process.cwd(),
      "/src/i18n/generated/i18n.generated.ts",
    ),
    logging: isLocal || isDevelopment,
  };
}

export default useI18nFactory;
