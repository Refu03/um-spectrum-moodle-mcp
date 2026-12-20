import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import {
  type AppConfig,
  ConfigurationError,
  getConfigSecrets,
  loadConfig,
} from "@moodle-core/config/config.js";
import { MoodleClient } from "@moodle-core/moodle/client.js";
import { MoodleDiscovery } from "@moodle-core/moodle/discovery.js";
import { Logger } from "@moodle-core/utils/logger.js";

function loadRootEnv(): void {
  const candidates = [
    path.resolve(process.cwd(), ".env"),
    path.resolve(process.cwd(), "..", "..", ".env"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      dotenv.config({ path: candidate, quiet: true } as dotenv.DotenvConfigOptions);
      break;
    }
  }
}

export type MoodleServiceHandle =
  | {
      configured: true;
      config: AppConfig;
      client: MoodleClient;
      discovery: MoodleDiscovery;
    }
  | {
      configured: false;
      error: string;
    };

let cachedHandle: MoodleServiceHandle | null = null;

export function getMoodleService(forceReload = false): MoodleServiceHandle {
  if (cachedHandle && !forceReload) {
    return cachedHandle;
  }

  loadRootEnv();

  try {
    const config = loadConfig(process.env);
    const logger = new Logger(config.logLevel, getConfigSecrets(config));
    const client = new MoodleClient({ config, logger });
    const discovery = new MoodleDiscovery(client);
    cachedHandle = { configured: true, config, client, discovery };
    return cachedHandle;
  } catch (err) {
    const msg =
      err instanceof ConfigurationError
        ? err.message
        : "Moodle connection is not configured.";
    cachedHandle = { configured: false, error: msg };
    return cachedHandle;
  }
}

export function resetMoodleServiceCache(): void {
  cachedHandle = null;
}
