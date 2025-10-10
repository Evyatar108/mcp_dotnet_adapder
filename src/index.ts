#!/usr/bin/env node

/**
 * .NET Adapter MCP Server
 * 
 * Provides token-efficient tools for running .NET build and test commands.
 * Filters output to show only relevant information (errors, test results).
 * 
 * Refactored to follow SOLID principles with modular architecture.
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

// Services
import { DotnetProcessExecutor } from "./services/ProcessExecutor.js";
import { FileSystemService } from "./services/FileSystemService.js";
import { ProjectDiscovery } from "./services/ProjectDiscovery.js";

// Tools
import { DotnetBuildTool } from "./tools/build/DotnetBuildTool.js";
import { DotnetTestTool } from "./tools/test/DotnetTestTool.js";
import { DotnetCoverageTool } from "./tools/coverage/DotnetCoverageTool.js";
import { DotnetFormatTool } from "./tools/format/DotnetFormatTool.js";

// Registry
import { ToolRegistry } from "./registry/ToolRegistry.js";

/**
 * Initialize services with dependency injection
 */
const executor = new DotnetProcessExecutor();
const fs = new FileSystemService();
const projectDiscovery = new ProjectDiscovery(fs);

/**
 * Initialize registry and register all tools
 */
const registry = new ToolRegistry();

// Register .NET build/test/format tools
registry.register(new DotnetBuildTool(executor, fs, projectDiscovery));
registry.register(new DotnetTestTool(executor, fs, projectDiscovery));
registry.register(new DotnetCoverageTool(executor, fs, projectDiscovery));
registry.register(new DotnetFormatTool(executor, fs, projectDiscovery));

/**
 * Create MCP server instance
 */
const server = new Server(
  {
    name: "dotnet-adapter",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

/**
 * Handler that lists available tools
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: registry.getToolDefinitions(),
  };
});

/**
 * Handler for tool execution
 */
server.setRequestHandler(CallToolRequestSchema, async (request, extra) => {
  const workingDir = String(
    request.params.arguments?.workingDirectory || process.cwd()
  );

  const tool = registry.get(request.params.name);

  if (!tool) {
    throw new Error(`Unknown tool: ${request.params.name}`);
  }

  return await tool.execute(request.params.arguments || {}, workingDir) as any;
});

/**
 /**
  * Start the server using stdio transport
  */
 async function main() {
   const transport = new StdioServerTransport();
   await server.connect(transport);
 }
main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
