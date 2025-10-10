/**
 * Parser for dotnet test output
 */

import { CommandResult } from "../../types/common.js";

/**
 * Parse and format test command output
 */
export class TestOutputParser {
  /**
   * Find the start of test execution in output
   */
  static findTestExecutionStart(lines: string[]): number {
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes("Starting test execution, please wait...")) {
        return i;
      }
    }
    return -1;
  }

  /**
   * Extract error lines and test output
   */
  static extractOutputSections(output: string): {
    errorLines: string[];
    testLines: string[];
  } {
    const lines = output.split(/\r?\n/);
    const startIdx = this.findTestExecutionStart(lines);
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

    return { errorLines, testLines };
  }

  /**
   * Format test result into a readable message
   */
  static formatResult(
    projectPath: string,
    filterDescription: string,
    result: CommandResult
  ): string {
    const output = result.stdout + result.stderr;
    const { errorLines, testLines } = this.extractOutputSections(output);

    let responseText = `Running tests from: ${projectPath}\nFilter: ${filterDescription}\n\n`;

    if (errorLines.length > 0) {
      responseText += "Build Errors:\n" + errorLines.join("\n") + "\n\n";
    }

    responseText += testLines.join("\n");

    // Check for common issues
    if (output.includes("No test matches the given testcase filter")) {
      responseText +=
        "\n\n⚠ No tests found matching the filter criteria.\nTips:\n- Check spelling of test/class/namespace name\n- Verify the test exists in the project";
    }

    return responseText;
  }

  /**
   * Build filter string based on provided parameters
   */
  static buildFilter(
    testMethod?: string,
    testClass?: string,
    namespace?: string
  ): { filter: string; description: string } | null {
    if (testMethod) {
      return {
        filter: `FullyQualifiedName~.${testMethod}`,
        description: `Test method: ${testMethod}`,
      };
    } else if (testClass) {
      return {
        filter: `FullyQualifiedName~.${testClass}.`,
        description: `Test class: ${testClass}`,
      };
    } else if (namespace) {
      return {
        filter: `FullyQualifiedName~${namespace}`,
        description: `Namespace: ${namespace}`,
      };
    }
    return null;
  }
}