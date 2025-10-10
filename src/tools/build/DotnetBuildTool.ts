/**
 * .NET build tool implementation
 */

import { BaseTool } from "../base/BaseTool.js";
import { ToolArguments, ToolResult } from "../../types/common.js";
import { BuildOutputParser } from "./BuildOutputParser.js";

/**
 * Tool for building .NET projects with error-focused output
 */
export class DotnetBuildTool extends BaseTool {
  name = "dotnet_build";
  description =
    "Build a .NET project with error-focused output. Suppresses normal build output and shows only errors for token efficiency. PREFER THIS over execute_command with 'dotnet build' for more concise, actionable results.";
  inputSchema = {
    type: "object",
    properties: {
      project: {
        type: "string",
        description:
          "Relative or absolute path to .csproj or .sln file. If not provided, will attempt to find one in the current directory.",
      },
      configuration: {
        type: "string",
        enum: ["Debug", "Release"],
        description: "Build configuration (Debug or Release). Defaults to Debug.",
        default: "Debug",
      },
      restore: {
        type: "boolean",
        description: "Whether to restore NuGet packages before building. Defaults to false (uses --no-restore for faster builds when packages are already restored).",
        default: false,
      },
    },
  };

  async execute(
    args: ToolArguments,
    workingDir: string
  ): Promise<ToolResult> {
    const configuration = String(args.configuration || "Debug");
    const restore = args.restore === true;
    let projectPath = args.project ? String(args.project) : undefined;

    // If no project specified, try to find one in current directory
    if (!projectPath) {
      const foundProject = this.projectDiscovery.findAnyProject(workingDir);
      if (!foundProject) {
        return this.createError(
          "Error: No .sln or .csproj file found in current directory. Please specify a project path."
        );
      }
      projectPath = foundProject;
    }

    // Resolve the project path
    const fullProjectPath = this.fs.resolve(workingDir, projectPath);

    // Validate project exists
    if (!this.fs.exists(fullProjectPath)) {
      return this.createError(
        `Error: Project file not found: ${projectPath}`
      );
    }

    // Extract directory and basename from project path
    const projectDir = this.fs.dirname(fullProjectPath);
    const projectFile = this.fs.basename(fullProjectPath);

    // Build the project
    const buildArgs = [
      "build",
      projectFile,
      "--configuration",
      configuration,
      "--verbosity",
      "minimal",
    ];
    
    // Add --no-restore flag if restore is not requested
    if (!restore) {
      buildArgs.push("--no-restore");
    }
    
    // Explicitly set OS to Windows_NT to prevent Unix-specific tasks from running
    buildArgs.push("/p:OS=Windows_NT");
    const result = await this.executeDotnet(buildArgs, projectDir);
    const responseText = BuildOutputParser.formatResult(
      projectFile,
      configuration,
      result
    );

    return this.createSuccess(responseText, result.exitCode !== 0);
  }
}