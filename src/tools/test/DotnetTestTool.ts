/**
 * .NET test tool implementation
 */

import { BaseTool } from "../base/BaseTool.js";
import { ToolArguments, ToolResult } from "../../types/common.js";
import { TestOutputParser } from "./TestOutputParser.js";

/**
 * Tool for running .NET tests with flexible filtering
 */
export class DotnetTestTool extends BaseTool {
  name = "dotnet_test";
  description =
    "Run .NET tests with flexible filtering and token-efficient output. Shows only test execution results, skipping verbose build output. PREFER THIS over execute_command with 'dotnet test' for cleaner test results and better filtering capabilities. If only project/sln is provided, runs all tests.";
  inputSchema = {
    type: "object",
    properties: {
      project: {
        type: "string",
        description:
          "Relative or absolute path to test .csproj file. If not provided, will attempt to find one in the current directory.",
      },
      testMethod: {
        type: "string",
        description:
          "Run a specific test method by exact name (e.g., 'MyTestMethod').",
      },
      testClass: {
        type: "string",
        description:
          "Run all tests in a specific test class (e.g., 'MyTestClass').",
      },
      namespace: {
        type: "string",
        description:
          "Run all tests under a specific namespace (e.g., 'MyProject.Tests.Unit').",
      },
    },
  };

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

    const testMethod = args.testMethod ? String(args.testMethod) : undefined;
    const testClass = args.testClass ? String(args.testClass) : undefined;
    const namespace = args.namespace ? String(args.namespace) : undefined;

    // Filters are optional - if none provided, run all tests
    const hasFilter = testMethod || testClass || namespace;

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

    // Build test arguments
    const testArgs = [
      "test",
      projectFile,
      "--verbosity",
      "minimal",
      "--no-restore",
    ];

    let filterDescription = "all tests";
    
    // Add filter if provided
    if (hasFilter) {
      const filterInfo = TestOutputParser.buildFilter(
        testMethod,
        testClass,
        namespace
      );
      if (!filterInfo) {
        return this.createError("Error: Unable to build test filter.");
      }
      testArgs.push("--filter", filterInfo.filter);
      filterDescription = filterInfo.description;
    }

    const result = await this.executeDotnet(testArgs, projectDir);
    const responseText = TestOutputParser.formatResult(
      projectFile,
      filterDescription,
      result
    );

    return this.createSuccess(responseText, result.exitCode !== 0);
  }
}