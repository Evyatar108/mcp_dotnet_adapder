#!/usr/bin/env node

/**
 * .NET Adapter MCP Server
 * 
 * Provides token-efficient tools for running .NET build and test commands.
 * Filters output to show only relevant information (errors, test results).
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { spawn } from "child_process";
import * as path from "path";
import * as fs from "fs";

/**
 * Execute a dotnet command and capture output
 */
async function executeDotnetCommand(
  args: string[],
  cwd: string
): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  return new Promise((resolve) => {
    const proc = spawn("dotnet", args, {
      cwd,
      shell: true,
    });

    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    proc.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    proc.on("close", (code) => {
      resolve({
        stdout,
        stderr,
        exitCode: code || 0,
      });
    });
  });
}

/**
 * Find project or solution files in the working directory
 */
function findDotnetProjects(workingDir: string): {
  solutions: string[];
  projects: string[];
} {
  const solutions: string[] = [];
  const projects: string[] = [];

  try {
    const files = fs.readdirSync(workingDir);
    for (const file of files) {
      if (file.endsWith(".sln")) {
        solutions.push(file);
      } else if (file.endsWith(".csproj")) {
        projects.push(file);
      }
    }
  } catch (error) {
    // Directory might not exist or be accessible
  }

  return { solutions, projects };
}

/**
 * Create an MCP server with .NET build and test tools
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
    tools: [
      {
        name: "dotnet_build",
        description:
          "Build a .NET project with error-focused output. Suppresses normal build output and shows only errors for token efficiency.",
        inputSchema: {
          type: "object",
          properties: {
            project: {
              type: "string",
              description:
                "Path to .csproj or .sln file relative to working directory. If not provided, will attempt to find one in the working directory.",
            },
            configuration: {
              type: "string",
              enum: ["Debug", "Release"],
              description: "Build configuration (Debug or Release). Defaults to Debug.",
              default: "Debug",
            },
            workingDirectory: {
              type: "string",
              description:
                "Working directory for the build command. Defaults to the current directory.",
            },
          },
        },
      },
      {
        name: "dotnet_test",
        description:
          "Run .NET tests with flexible filtering and token-efficient output. Shows only test execution results, skipping verbose build output.",
        inputSchema: {
          type: "object",
          properties: {
            project: {
              type: "string",
              description:
                "Path to test .csproj file relative to working directory. If not provided, will attempt to find one.",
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
            workingDirectory: {
              type: "string",
              description:
                "Working directory for the test command. Defaults to the current directory.",
            },
          },
        },
      },
    ],
  };
});

/**
 * Handler for tool execution
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const workingDir = String(
    request.params.arguments?.workingDirectory || process.cwd()
  );

  switch (request.params.name) {
    case "dotnet_build": {
      const configuration = String(
        request.params.arguments?.configuration || "Debug"
      );
      let projectPath = request.params.arguments?.project
        ? String(request.params.arguments.project)
        : undefined;

      // If no project specified, try to find one
      if (!projectPath) {
        const { solutions, projects } = findDotnetProjects(workingDir);
        if (solutions.length > 0) {
          projectPath = solutions[0];
        } else if (projects.length > 0) {
          projectPath = projects[0];
        } else {
          return {
            content: [
              {
                type: "text",
                text: "Error: No .sln or .csproj file found in working directory. Please specify a project path.",
              },
            ],
            isError: true,
          };
        }
      }

      // Validate project exists
      const fullProjectPath = path.resolve(workingDir, projectPath);
      if (!fs.existsSync(fullProjectPath)) {
        return {
          content: [
            {
              type: "text",
              text: `Error: Project file not found: ${projectPath}`,
            },
          ],
          isError: true,
        };
      }

      const buildArgs = [
        "build",
        projectPath,
        "--configuration",
        configuration,
        "--verbosity",
        "minimal",
        "--no-restore",
      ];

      const result = await executeDotnetCommand(buildArgs, workingDir);
      const output = result.stdout + result.stderr;
      const lines = output.split(/\r?\n/);

      // Extract only error lines
      const errorLines = lines.filter((line) => line.includes(": error "));

      let responseText = `Building: ${projectPath}\nConfiguration: ${configuration}\n\n`;

      if (errorLines.length > 0) {
        responseText += "Build Errors:\n" + errorLines.join("\n");
        responseText += "\n\nBuild failed.";
      } else if (result.exitCode !== 0) {
        responseText += "Build failed with no specific errors captured.\n\n";
        responseText += output;
      } else {
        responseText += "✓ Build completed successfully!";
      }

      return {
        content: [
          {
            type: "text",
            text: responseText,
          },
        ],
        isError: result.exitCode !== 0,
      };
    }

    case "dotnet_test": {
      let projectPath = request.params.arguments?.project
        ? String(request.params.arguments.project)
        : undefined;

      // If no project specified, try to find a test project
      if (!projectPath) {
        const { projects } = findDotnetProjects(workingDir);
        const testProjects = projects.filter(
          (p) =>
            p.toLowerCase().includes("test") ||
            p.toLowerCase().includes("spec")
        );
        if (testProjects.length > 0) {
          projectPath = testProjects[0];
        } else if (projects.length > 0) {
          projectPath = projects[0];
        } else {
          return {
            content: [
              {
                type: "text",
                text: "Error: No test project file found in working directory. Please specify a project path.",
              },
            ],
            isError: true,
          };
        }
      }

      const testMethod = request.params.arguments?.testMethod
        ? String(request.params.arguments.testMethod)
        : undefined;
      const testClass = request.params.arguments?.testClass
        ? String(request.params.arguments.testClass)
        : undefined;
      const namespace = request.params.arguments?.namespace
        ? String(request.params.arguments.namespace)
        : undefined;

      // Validate that at least one filter is provided
      if (!testMethod && !testClass && !namespace) {
        return {
          content: [
            {
              type: "text",
              text: "Error: At least one filter parameter must be provided (testMethod, testClass, or namespace).",
            },
          ],
          isError: true,
        };
      }

      // Validate project exists
      const fullProjectPath = path.resolve(workingDir, projectPath);
      if (!fs.existsSync(fullProjectPath)) {
        return {
          content: [
            {
              type: "text",
              text: `Error: Project file not found: ${projectPath}`,
            },
          ],
          isError: true,
        };
      }

      // Build the filter string
      let filter = "";
      let filterDescription = "";
      if (testMethod) {
        filter = `FullyQualifiedName~.${testMethod}`;
        filterDescription = `Test method: ${testMethod}`;
      } else if (testClass) {
        filter = `FullyQualifiedName~.${testClass}.`;
        filterDescription = `Test class: ${testClass}`;
      } else if (namespace) {
        filter = `FullyQualifiedName~${namespace}`;
        filterDescription = `Namespace: ${namespace}`;
      }

      const testArgs = [
        "test",
        projectPath,
        "--filter",
        filter,
        "--verbosity",
        "minimal",
        "--no-restore",
      ];

      const result = await executeDotnetCommand(testArgs, workingDir);
      const output = result.stdout + result.stderr;
      const lines = output.split(/\r?\n/);

      // Find the start of test execution
      let startIdx = -1;
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes("Starting test execution, please wait...")) {
          startIdx = i;
          break;
        }
      }

      let responseText = `Running tests from: ${projectPath}\nFilter: ${filterDescription}\n\n`;

      // Extract error lines before test execution and test results after
      const errorLines: string[] = [];
      const testLines: string[] = [];

      if (startIdx >= 0) {
        // Capture errors before test execution
        for (let i = 0; i < startIdx; i++) {
          if (lines[i].includes(": error ")) {
            errorLines.push(lines[i]);
          }
        }
        // Capture test execution output
        for (let i = startIdx; i < lines.length; i++) {
          testLines.push(lines[i]);
        }
      } else {
        // If pattern not found, capture everything
        testLines.push(...lines);
      }

      if (errorLines.length > 0) {
        responseText += "Build Errors:\n" + errorLines.join("\n") + "\n\n";
      }

      responseText += testLines.join("\n");

      // Check for common issues
      if (output.includes("No test matches the given testcase filter")) {
        responseText +=
          "\n\n⚠ No tests found matching the filter criteria.\nTips:\n- Check spelling of test/class/namespace name\n- Verify the test exists in the project";
      }

      return {
        content: [
          {
            type: "text",
            text: responseText,
          },
        ],
        isError: result.exitCode !== 0,
      };
    }

    default:
      throw new Error(`Unknown tool: ${request.params.name}`);
  }
});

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
