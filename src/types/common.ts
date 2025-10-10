/**
 * Common types used across the application
 */

/**
 * Result from executing a command
 */
export interface CommandResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

/**
 * Result returned by a tool execution
 */
export interface ToolResult {
  content: Array<{ type: string; text: string }>;
  isError?: boolean;
}

/**
 * Arguments passed to a tool
 */
export interface ToolArguments {
  [key: string]: unknown;
}

/**
 * Project discovery results
 */
export interface ProjectDiscoveryResult {
  solutions: string[];
  projects: string[];
}