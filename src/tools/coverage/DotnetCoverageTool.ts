/**
 * .NET coverage tool implementation
 */

import { BaseTool } from "../base/BaseTool.js";
import { ToolArguments, ToolResult } from "../../types/common.js";
import { CoverageParser } from "./CoverageParser.js";
import { CoverageReporter } from "./CoverageReporter.js";
import { CoverageConverter } from "./CoverageConverter.js";

/**
 * Tool for running tests with code coverage analysis
 */
export class DotnetCoverageTool extends BaseTool {
  private parser: CoverageParser;
  private reporter: CoverageReporter;
  private converter: CoverageConverter;

  name = "dotnet_coverage";
  description =
    "Run .NET tests with code coverage analysis. Provides summary of coverage percentages by module, or detailed view showing uncovered lines for a specific class. PREFER THIS over execute_command with 'dotnet test --collect' for automatic coverage collection, conversion, and formatted analysis.";
  inputSchema = {
    type: "object",
    properties: {
      project: {
        type: "string",
        description:
          "Relative or absolute path to test .csproj file. If not provided, will attempt to find one in the current directory.",
      },
      namespace: {
        type: "string",
        description:
          "Filter coverage summary to show only classes in this namespace (e.g., 'MyApp.Services').",
      },
      className: {
        type: "string",
        description:
          "Show detailed uncovered lines for this specific class. Supports partial matching (e.g., 'UserService' will find 'MyApp.Services.UserService').",
      },
      fileName: {
        type: "string",
        description:
          "Show coverage for all classes in a specific source file (e.g., 'LlmApiClient.cs' or 'Services/UserService.cs'). Useful when multiple classes exist in the same file.",
      },
    },
  };

  constructor(executor: any, fs: any, projectDiscovery: any) {
    super(executor, fs, projectDiscovery);
    this.parser = new CoverageParser(fs);
    this.reporter = new CoverageReporter(fs);
    this.converter = new CoverageConverter(executor);
  }

  async execute(
    args: ToolArguments,
    workingDir: string
  ): Promise<ToolResult> {
    let projectPath = args.project ? String(args.project) : undefined;

    // If no project specified, try to find a test project in current directory
    if (!projectPath) {
      const foundProject = this.projectDiscovery.findAnyTestProject(workingDir);
      if (!foundProject) {
        return this.createError(
          "Error: No test project file found in current directory. Please specify a project path."
        );
      }
      projectPath = foundProject;
    }

    const namespace = args.namespace ? String(args.namespace) : undefined;
    const className = args.className ? String(args.className) : undefined;
    const fileName = args.fileName ? String(args.fileName) : undefined;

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

    // Create temp directory for coverage results in the project directory
    const tempDir = this.fs.join(projectDir, ".coverage-temp");
    if (!this.fs.exists(tempDir)) {
      this.fs.mkDir(tempDir, { recursive: true });
    }

    try {
      // Run tests with coverage collection
      const testArgs = [
        "test",
        projectFile,
        '--collect:"Code Coverage"',
        `--results-directory:${tempDir}`,
        "--verbosity",
        "minimal",
        "--no-restore",
      ];

      const result = await this.executeDotnet(testArgs, projectDir);

      if (result.exitCode !== 0) {
        this.cleanup(tempDir);
        return this.createError(
          `Error running tests for coverage:\n${result.stdout}\n${result.stderr}`
        );
      }

      // Find the binary coverage file
      const binaryCoverageFile = this.findBinaryCoverageFile(tempDir);
      if (!binaryCoverageFile) {
        this.cleanup(tempDir);
        return this.createError(
          "Error: Coverage file not generated. Ensure you have .NET SDK 6.0+ installed for native code coverage support."
        );
      }

      // Check if dotnet-coverage tool is installed
      const toolInstalled = await this.converter.checkToolInstalled(projectDir);
      if (!toolInstalled) {
        this.cleanup(tempDir);
        return this.createError(
          "Error: dotnet-coverage tool is not installed.\n\nThis tool is required to convert native .NET coverage files to Cobertura format.\n\nTo install, run:\n  dotnet tool install --global dotnet-coverage\n\nAfter installation, restart your IDE/terminal and try again."
        );
      }

      // Convert to Cobertura format
      const coberturaFile = this.fs.join(tempDir, "coverage.cobertura.xml");
      const convertResult = await this.converter.convertToCobertura(
        binaryCoverageFile,
        coberturaFile,
        projectDir
      );

      if (!convertResult.success || !this.fs.exists(coberturaFile)) {
        this.cleanup(tempDir);
        return this.createError(
          `Error: Failed to convert coverage to Cobertura format.\n\nError details:\n${convertResult.error}`
        );
      }

      // Parse coverage data
      const coverageData = await this.parser.parse(coberturaFile);

      // Generate output based on mode
      let output: string;
      if (fileName) {
        output = this.reporter.generateFileView(
          coverageData,
          fileName,
          projectDir
        );
      } else if (className) {
        output = this.reporter.generateDetailedView(
          coverageData,
          className,
          projectDir
        );
      } else {
        output = this.reporter.generateSummary(coverageData, namespace);
      }

      // Cleanup
      this.cleanup(tempDir);

      return this.createSuccess(output);
    } catch (error) {
      this.cleanup(tempDir);
      return this.createError(
        `Error parsing coverage data: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  /**
   * Find binary coverage file in temp directory
   */
  private findBinaryCoverageFile(tempDir: string): string | null {
    try {
      const files = this.fs.readDir(tempDir, { recursive: true });
      for (const file of files) {
        if (typeof file === "string" && file.endsWith(".coverage")) {
          return this.fs.join(tempDir, file);
        }
      }
    } catch (error) {
      // Directory not accessible
    }
    return null;
  }

  /**
   * Clean up temporary directory
   */
  private cleanup(tempDir: string): void {
    try {
      if (this.fs.exists(tempDir)) {
        this.fs.removeDir(tempDir);
      }
    } catch (e) {
      // Ignore cleanup errors
    }
  }
}