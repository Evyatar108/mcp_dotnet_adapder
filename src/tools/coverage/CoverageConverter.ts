/**
 * Convert binary coverage files to Cobertura XML format
 */

import { spawn } from "child_process";
import { IProcessExecutor } from "../../services/ProcessExecutor.js";

/**
 * Handle coverage file conversion using dotnet-coverage tool
 */
export class CoverageConverter {
  constructor(private executor: IProcessExecutor) {}

  /**
   * Check if dotnet-coverage tool is installed
   */
  async checkToolInstalled(workingDir: string): Promise<boolean> {
    const result = await this.executor.execute(
      "dotnet",
      ["tool", "list", "--global"],
      workingDir
    );
    return result.stdout.includes("dotnet-coverage");
  }

  /**
   * Convert binary coverage file to Cobertura XML format
   */
  async convertToCobertura(
    binaryFile: string,
    outputFile: string,
    workingDir: string
  ): Promise<{ success: boolean; error?: string }> {
    return new Promise((resolve) => {
      // Call dotnet-coverage directly as a global tool
      const proc = spawn(
        "dotnet-coverage",
        ["merge", binaryFile, "-o", outputFile, "-f", "cobertura"],
        {
          cwd: workingDir,
          shell: true,
        }
      );

      let stdout = "";
      let stderr = "";

      proc.stdout.on("data", (data) => {
        stdout += data.toString();
      });

      proc.stderr.on("data", (data) => {
        stderr += data.toString();
      });

      proc.on("close", (code) => {
        if (code !== 0) {
          resolve({
            success: false,
            error: `Conversion failed with exit code ${code}\n${stdout}\n${stderr}`,
          });
        } else {
          resolve({ success: true });
        }
      });
    });
  }
}