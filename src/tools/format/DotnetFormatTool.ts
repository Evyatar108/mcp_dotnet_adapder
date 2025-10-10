/**
 * .NET format tool implementation
 */

import { BaseTool } from "../base/BaseTool.js";
import { ToolArguments, ToolResult } from "../../types/common.js";
import { FormatOutputParser } from "./FormatOutputParser.js";

/**
 * Tool for formatting .NET code files automatically
 */
export class DotnetFormatTool extends BaseTool {
  name = "dotnet_format";
  description =
    "Format .NET code files automatically using dotnet format. STRONGLY PREFER THIS over manually editing files to fix formatting/style issues like indentation, spacing, braces, or naming conventions. Use this when build errors mention formatting violations (IDE rules, code style) or when you need to apply consistent code style to specific files.";
  inputSchema = {
    type: "object",
    properties: {
      project: {
        type: "string",
        description:
          "Relative or absolute path to the MSBuild project or solution file (.csproj or .sln) to run code formatting on.",
      },
      include: {
        type: "string",
        description:
          "A space-separated list of file or folder paths to include in formatting, relative to the project/solution directory (e.g., 'Program.cs' or 'src/Utils.cs src/Models'). These paths are resolved relative to the directory containing the project/sln file.",
      },
      verify: {
        type: "boolean",
        description:
          "If true, checks if files are formatted without making changes. Returns exit code 0 if formatted, non-zero if formatting needed. Useful for testing before actual formatting.",
        default: false,
      },
    },
    required: ["project", "include"],
  };

  async execute(
    args: ToolArguments,
    workingDir: string
  ): Promise<ToolResult> {
    const include = args.include ? String(args.include) : undefined;
    const verify = args.verify === true;
    const projectPath = args.project ? String(args.project) : undefined;

    if (!include) {
      return this.createError(
        "Error: The 'include' parameter is required. Specify files or folders to format (e.g., 'Program.cs' or 'src/Utils')."
      );
    }

    if (!projectPath) {
      return this.createError(
        "Error: The 'project' parameter is required. Specify the path to a .csproj or .sln file."
      );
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

    // Validate that all included files exist
    const includeFiles = include.split(/\s+/).filter(f => f.length > 0);
    const missingFiles: string[] = [];
    
    for (const file of includeFiles) {
      const fullPath = this.fs.resolve(projectDir, file);
      if (!this.fs.exists(fullPath)) {
        missingFiles.push(file);
      }
    }

    if (missingFiles.length > 0) {
      return this.createError(
        `Error: The following files/folders do not exist relative to the project directory (${projectDir}):\n` +
        missingFiles.map(f => `  - ${f}`).join('\n') +
        `\n\nNote: Paths in 'include' must be relative to the project/solution directory.`
      );
    }

    // Build format command arguments
    const formatArgs = ["format"];
    formatArgs.push(projectFile);
    formatArgs.push("--include", include);
    formatArgs.push("--severity", "warn");
    formatArgs.push("--no-restore");
    formatArgs.push("--verbosity", "detailed");

    if (verify) {
      formatArgs.push("--verify-no-changes");
    }

    const result = await this.executeDotnet(formatArgs, projectDir);

    let responseText: string;
    if (verify) {
      responseText = FormatOutputParser.formatVerifyResult(
        projectFile,
        projectDir,
        include,
        result
      );
    } else {
      responseText = FormatOutputParser.formatFormatResult(
        projectFile,
        projectDir,
        include,
        result
      );
    }

    // In verify mode, non-zero exit is informational, not an error
    const isError = verify ? false : result.exitCode !== 0;
    return this.createSuccess(responseText, isError);
  }
}