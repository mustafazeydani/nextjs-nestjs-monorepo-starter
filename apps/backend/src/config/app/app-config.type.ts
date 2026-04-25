import type { Environment } from "@/constants/app.constants";

export type AppConfig = {
  nodeEnv: `${Environment}`;
  isHttps: boolean;
  name: string;
  appPrefix: string;
  url: string;
  port: number;
  debug: boolean;
  fallbackLanguage: string;
  appLogging: boolean;
  logLevel: string;
  logService: string;
  corsOrigin: boolean | string[] | "*";
  localFileUpload: boolean;
  clientUrl: string;
  cdnDomain: string;
};
