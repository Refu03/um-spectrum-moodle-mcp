import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { type ToolContext, toolError, toolSuccess } from "./helpers.js";

export function registerAccountTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "moodle_get_site_info",
    {
      title: "Get Moodle Site Info",
      description:
        "Retrieve Moodle site metadata, Moodle version, authenticated student user ID and identity, file download capability, and exposed external service functions.",
      inputSchema: {},
    },
    async () => {
      try {
        const info = await ctx.discovery.getSiteInfo(true);
        return toolSuccess(
          {
            sitename: info.sitename,
            siteurl: info.siteurl,
            moodleRelease: info.release ?? null,
            moodleVersion: info.version ?? null,
            auth: {
              primaryMode: ctx.client.getPrimaryAuthMode(),
              sessionFallbackConfigured: ctx.client.hasSessionFallback(),
              readOnly: true,
            },
            user: {
              id: info.userid,
              username: info.username,
              firstname: info.firstname,
              lastname: info.lastname,
              fullname: info.fullname,
              lang: info.lang,
            },
            capabilities: {
              canDownloadFiles: info.downloadfiles === 1,
              canUploadFiles: info.uploadfiles === 1,
              exposedFunctionCount: (info.functions ?? []).length,
              exposedFunctions: (info.functions ?? []).map((f) => f.name),
            },
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );
}
