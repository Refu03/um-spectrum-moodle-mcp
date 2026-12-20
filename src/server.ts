import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { LocalFileCache } from "./cache/file-cache.js";
import { SyncSnapshotStore } from "./cache/sync-snapshot.js";
import { type AppConfig, getConfigSecrets } from "./config/config.js";
import { type FetchLike, MoodleClient } from "./moodle/client.js";
import { MoodleDiscovery } from "./moodle/discovery.js";
import { registerStudyPrompts } from "./prompts/study-prompts.js";
import { registerCalendarResource } from "./resources/calendar.js";
import { registerCourseResources } from "./resources/courses.js";
import { registerDashboardResource } from "./resources/dashboard.js";
import { registerAccountTools } from "./tools/account.js";
import { registerAssignmentTools } from "./tools/assignments.js";
import { registerCalendarTools } from "./tools/calendar.js";
import { registerContentTools } from "./tools/content.js";
import { registerCourseTools } from "./tools/courses.js";
import { registerFileTools } from "./tools/files.js";
import { registerForumTools } from "./tools/forums.js";
import { registerGradeTools } from "./tools/grades.js";
import type { ToolContext } from "./tools/helpers.js";
import { registerLocalCourseworkTools } from "./tools/local-coursework.js";
import { registerQuizTools } from "./tools/quizzes.js";
import { registerStudyTools } from "./tools/study.js";
import { registerSyncTools } from "./tools/sync.js";
import { Logger } from "./utils/logger.js";

export interface CreateServerOptions {
  fetchFn?: FetchLike;
  logger?: Logger;
  fileCache?: LocalFileCache;
  snapshotStore?: SyncSnapshotStore;
}

export function createMoodleMcpServer(
  config: AppConfig,
  options: CreateServerOptions = {}
): {
  server: McpServer;
  client: MoodleClient;
  discovery: MoodleDiscovery;
  logger: Logger;
  fileCache: LocalFileCache;
  snapshotStore: SyncSnapshotStore;
} {
  const logger =
    options.logger ?? new Logger(config.logLevel, getConfigSecrets(config));

  const client = new MoodleClient({
    config,
    logger,
    fetchFn: options.fetchFn,
  });

  const cacheDir = config.cacheDir ?? ".moodle-cache";
  const fileCache =
    options.fileCache ??
    new LocalFileCache({
      cacheDir,
      ttlMs: config.cacheTtlMs ?? 86400000,
      maxBytes: config.cacheMaxBytes ?? 104857600,
    });
  const snapshotStore =
    options.snapshotStore ?? new SyncSnapshotStore(cacheDir);

  const discovery = new MoodleDiscovery(client);
  const ctx: ToolContext = { client, discovery, fileCache, snapshotStore };

  const server = new McpServer({
    name: "moodle-study-mcp",
    version: "1.0.0",
  });

  // Register all MCP tools
  registerAccountTools(server, ctx);
  registerCourseTools(server, ctx);
  registerContentTools(server, ctx);
  registerFileTools(server, ctx);
  registerAssignmentTools(server, ctx);
  registerQuizTools(server, ctx);
  registerGradeTools(server, ctx);
  registerCalendarTools(server, ctx);
  registerForumTools(server, ctx);
  registerStudyTools(server, ctx);
  registerSyncTools(server, ctx);
  registerLocalCourseworkTools(server);

  // Register all MCP resources
  registerCourseResources(server, ctx);
  registerDashboardResource(server, ctx);
  registerCalendarResource(server, ctx);

  // Register all MCP prompts
  registerStudyPrompts(server);

  return { server, client, discovery, logger, fileCache, snapshotStore };
}
