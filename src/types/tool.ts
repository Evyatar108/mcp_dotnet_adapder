/**
 * Tool interface and related types
 */

import { ToolArguments, ToolResult } from "./common.js";

/**
 * Base interface that all tools must implement
 */
export interface ITool {
  name: string;
  description: string;
  inputSchema: object;
  execute(args: ToolArguments, workingDir: string): Promise<ToolResult>;
}

/**
 * Tool definition for MCP server registration
 */
export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: object;
}