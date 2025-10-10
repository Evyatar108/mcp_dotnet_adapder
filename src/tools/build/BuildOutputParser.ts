/**
 * Parser for dotnet build output
 */

import { CommandResult } from "../../types/common.js";

/**
 * Parse and format build command output
 */
export class BuildOutputParser {
  /**
   * Extract error lines from build output
   */
  static extractErrors(output: string): string[] {
    const lines = output.split(/\r?\n/);
    return lines.filter((line) => line.includes(": error "));
  }

  /**
   * Format build result into a readable message
   */
  static formatResult(
    projectPath: string,
    configuration: string,
    result: CommandResult
  ): string {
    const output = result.stdout + result.stderr;
    const errorLines = this.extractErrors(output);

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

    return responseText;
  }
}