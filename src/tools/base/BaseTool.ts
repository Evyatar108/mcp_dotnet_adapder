/**
 * Base class for all .NET tools
 */

import { ITool } from "../../types/tool.js";
import { ToolArguments, ToolResult } from "../../types/common.js";
import { IProcessExecutor } from "../../services/ProcessExecutor.js";
import { IFileSystemService } from "../../services/FileSystemService.js";
import { ProjectDiscovery } from "../../services/ProjectDiscovery.js";

/**
 * Abstract base class that all tools should extend
 */
export abstract class BaseTool implements ITool {
  abstract name: string;
  abstract description: string;
  abstract inputSchema: object;

  constructor(
    protected executor: IProcessExecutor,
    protected fs: IFileSystemService,
    protected projectDiscovery: ProjectDiscovery
  ) {}

  abstract execute(
    args: ToolArguments,
    workingDir: string
  ): Promise<ToolResult>;

  /**
   * Create an error result
   */
  protected createError(message: string): ToolResult {
    return {
      content: [{ type: "text", text: message }],
      isError: true,
    };
  }

  /**
   * Create a success result
   */
  protected createSuccess(message: string, isError: boolean = false): ToolResult {
    return {
      content: [{ type: "text", text: message }],
      isError,
    };
  }

  /**
   * Validate that a project file exists
   */
  protected validateProjectExists(
    projectPath: string,
    workingDir: string
  ): string | null {
    const fullPath = this.fs.resolve(workingDir, projectPath);
    if (!this.fs.exists(fullPath)) {
      return `Error: Project file not found: ${projectPath}`;
    }
    return null;
  }

  /**
   * Execute a dotnet command
   */
  protected async executeDotnet(
    args: string[],
    workingDir: string
  ) {
    return await this.executor.execute("dotnet", args, workingDir);
  }
}