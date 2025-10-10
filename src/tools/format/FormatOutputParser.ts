/**
 * Parser for dotnet format output
 */

import { CommandResult } from "../../types/common.js";

/**
 * Parse and format dotnet format command output
 */
export class FormatOutputParser {
  /**
   * Format the result message for verify mode
   */
  static formatVerifyResult(
    projectFile: string,
    projectDir: string,
    include: string,
    result: CommandResult
  ): string {
    const output = result.stdout + result.stderr;
    
    let responseText = `Checking files: ${include}\n`;
    responseText += `Project: ${projectFile}\n`;
    responseText += `Working directory: ${projectDir}\n`;
    responseText += `Mode: Verify (no changes will be made)\n\n`;

    if (result.exitCode !== 0) {
      responseText += "⚠ Formatting changes needed!\n\n";
      responseText += output;
      responseText += "\n\nRun without 'verify' parameter to apply formatting.";
    } else {
      responseText += "✓ All files are properly formatted - no changes needed!";
    }

    return responseText;
  }

  /**
   * Format the result message for format mode
   */
  static formatFormatResult(
    projectFile: string,
    projectDir: string,
    include: string,
    result: CommandResult
  ): string {
    const output = result.stdout + result.stderr;
    
    let responseText = `Formatting files: ${include}\n`;
    responseText += `Project: ${projectFile}\n`;
    responseText += `Working directory: ${projectDir}\n\n`;

    if (result.exitCode !== 0) {
      responseText += "Formatting failed:\n";
      responseText += output;
    } else {
      // Extract the "Formatted X of Y files" line from the output
      const formattedMatch = output.match(/Formatted (\d+) of (\d+) files?\./);
      
      if (formattedMatch) {
        const formattedCount = parseInt(formattedMatch[1]);
        const totalCount = parseInt(formattedMatch[2]);
        
        if (formattedCount === 0) {
          responseText += `✓ No formatting changes needed - all ${totalCount} file(s) are properly formatted!`;
        } else {
          responseText += `✓ Formatted ${formattedCount} of ${totalCount} file(s)`;
        }
      } else {
        // Fallback if the pattern is not found
        responseText += "✓ Formatting complete!";
      }
    }

    return responseText;
  }
}