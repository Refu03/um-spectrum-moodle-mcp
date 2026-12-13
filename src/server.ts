import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { AppConfig } from "./config/config.js";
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
import { Logger } from "./utils/logger.js";

export interface CreateServerOptions {
  fetchFn?: FetchLike;
  logger?: Logger;
}

export function createMoodleMcpServer(
  config: AppConfig,
  options: CreateServerOptions = {}
): {
  server: McpServer;
  client: MoodleClient;
  discovery: MoodleDiscovery;
  logger: Logger;
} {
  const logger =
    options.logger ?? new Logger(config.logLevel, [config.moodleToken]);

  const client = new MoodleClient({
    config,
    logger,
    fetchFn: options.fetchFn,
  });

  const discovery = new MoodleDiscovery(client);
  const ctx: ToolContext = { client, discovery };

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
  registerLocalCourseworkTools(server);

  // Register all MCP resources
  registerCourseResources(server, ctx);
  registerDashboardResource(server, ctx);
  registerCalendarResource(server, ctx);

  // Register all MCP prompts
  registerStudyPrompts(server);

  return { server, client, discovery, logger };
}
