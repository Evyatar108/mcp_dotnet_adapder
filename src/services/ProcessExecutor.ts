/**
 * Process execution abstraction for running commands
 */

import { spawn } from "child_process";
import { CommandResult } from "../types/common.js";

/**
 * Interface for executing external processes
 */
export interface IProcessExecutor {
  execute(command: string, args: string[], cwd: string): Promise<CommandResult>;
}

/**
 * Implementation for executing .NET CLI commands
 */
export class DotnetProcessExecutor implements IProcessExecutor {
  /**
   * Execute a dotnet command and capture output
   */
  async execute(
    command: string,
    args: string[],
    cwd: string
  ): Promise<CommandResult> {
    return new Promise((resolve) => {
      // Ensure bash is in PATH for MSBuild Exec tasks (like chmod from Selenium packages)
      const env = { ...process.env };
      const bashPaths = [
        'C:\\Windows\\System32',  // WSL bash location
        'C:\\Program Files\\Git\\usr\\bin',  // Git Bash location
        'C:\\Program Files\\Git\\bin'  // Git Bash alternative location
      ];
      
      // Add bash paths to PATH if not already present
      const currentPath = env.PATH || '';
      const pathsToAdd = bashPaths.filter(p => !currentPath.includes(p));
      if (pathsToAdd.length > 0) {
        env.PATH = `${pathsToAdd.join(';')};${currentPath}`;
      }
      
      const proc = spawn(command, args, {
        cwd,
        shell: 'powershell.exe',
        env, // Use augmented environment with bash in PATH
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
}