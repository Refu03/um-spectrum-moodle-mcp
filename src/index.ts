#!/usr/bin/env node
import { randomUUID } from "node:crypto";
import http from "node:http";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { getConfigSecrets, loadConfig } from "./config/config.js";
import { createMoodleMcpServer } from "./server.js";
import { Logger, redactSecrets } from "./utils/logger.js";

async function startStdio(): Promise<void> {
  const config = loadConfig();
  const logger = new Logger(config.logLevel, getConfigSecrets(config));
  const { server } = createMoodleMcpServer(config, { logger });

  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info("Moodle Study MCP Server running on STDIO transport");
}

async function startHttp(): Promise<void> {
  const config = loadConfig();
  const logger = new Logger(config.logLevel, getConfigSecrets(config));
  const { server } = createMoodleMcpServer(config, { logger });

  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => randomUUID(),
  });
  await server.connect(transport);

  const httpServer = http.createServer(async (req, res) => {
    if (req.url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "ok", server: "moodle-study-mcp" }));
      return;
    }

    if (req.url === "/mcp") {
      try {
        await transport.handleRequest(req, res);
      } catch (err) {
        logger.error("Error handling Streamable HTTP MCP request", err);
        if (!res.headersSent) {
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Internal server error" }));
        }
      }
      return;
    }

    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not found" }));
  });

  httpServer.listen(config.mcpHttpPort, config.mcpHttpHost, () => {
    logger.info(
      `Moodle Study MCP Server listening on http://${config.mcpHttpHost}:${config.mcpHttpPort}/mcp`
    );
  });
}

async function main(): Promise<void> {
  const config = loadConfig();
  if (config.mcpTransport === "http") {
    await startHttp();
  } else {
    await startStdio();
  }
}

main().catch((err) => {
  // Always write fatal errors to stderr, never stdout, with secrets redacted
  const rawMessage = err instanceof Error ? err.message : String(err);
  const safeMessage = String(
    redactSecrets(rawMessage, [
      process.env.MOODLE_TOKEN,
      process.env.MOODLE_SESSION_COOKIE,
    ])
  );
  process.stderr.write(`Fatal startup error: ${safeMessage}\n`);
  process.exit(1);
});
