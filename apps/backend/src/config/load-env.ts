import { existsSync } from "node:fs";
import path from "node:path";
import { config } from "dotenv";

const WORKSPACE_ROOT_MARKER = "pnpm-workspace.yaml";
const loadedEnvFiles = new Set<string>();

function getNormalizedNodeEnv() {
  switch (process.env.NODE_ENV) {
    case "production":
    case "test":
      return process.env.NODE_ENV;
    default:
      return "development";
  }
}

function findWorkspaceRoot(startDir: string) {
  let currentDir = path.resolve(startDir);

  while (true) {
    if (existsSync(path.join(currentDir, WORKSPACE_ROOT_MARKER))) {
      return currentDir;
    }

    const parentDir = path.dirname(currentDir);

    if (parentDir === currentDir) {
      return path.resolve(startDir);
    }

    currentDir = parentDir;
  }
}

function getEnvFilesForDirectory(baseDir: string, nodeEnv: string) {
  return [
    path.join(baseDir, `.env.${nodeEnv}.local`),
    path.join(baseDir, ".env.local"),
    path.join(baseDir, `.env.${nodeEnv}`),
    path.join(baseDir, ".env"),
  ];
}

function getDockerEnvFilesForDirectory(baseDir: string, nodeEnv: string) {
  return [path.join(baseDir, "docker", nodeEnv, ".env")];
}

export function loadBackendEnv() {
  const workspaceRoot = findWorkspaceRoot(process.cwd());
  const nodeEnv = getNormalizedNodeEnv();
  const backendRoot = path.join(workspaceRoot, "apps", "backend");
  const envFiles = [
    ...getEnvFilesForDirectory(backendRoot, nodeEnv),
    ...getDockerEnvFilesForDirectory(backendRoot, nodeEnv),
    ...getEnvFilesForDirectory(workspaceRoot, nodeEnv),
  ];

  for (const envFile of envFiles) {
    if (!existsSync(envFile) || loadedEnvFiles.has(envFile)) {
      continue;
    }

    config({ path: envFile, override: false, quiet: true });
    loadedEnvFiles.add(envFile);
  }
}

loadBackendEnv();
