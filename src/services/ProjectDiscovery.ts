/**
 * Service for discovering .NET projects in directories
 */

import { IFileSystemService } from "./FileSystemService.js";
import { ProjectDiscoveryResult } from "../types/common.js";

/**
 * Service to find .NET solution and project files
 */
export class ProjectDiscovery {
  constructor(private fs: IFileSystemService) {}

  /**
   * Find all solution and project files in the working directory
   */
  findProjects(workingDir: string): ProjectDiscoveryResult {
    const solutions: string[] = [];
    const projects: string[] = [];

    try {
      const files = this.fs.readDir(workingDir);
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
   * Find test projects (projects with "test" or "spec" in the name)
   */
  findTestProjects(workingDir: string): string[] {
    const { projects } = this.findProjects(workingDir);
    return projects.filter(
      (p) =>
        p.toLowerCase().includes("test") ||
        p.toLowerCase().includes("spec")
    );
  }

  /**
   * Find a project file, preferring solutions over projects
   */
  findAnyProject(workingDir: string): string | null {
    const { solutions, projects } = this.findProjects(workingDir);
    
    if (solutions.length > 0) {
      return solutions[0];
    }
    
    if (projects.length > 0) {
      return projects[0];
    }
    
    return null;
  }

  /**
   * Find a test project, preferring test projects over regular projects
   */
  findAnyTestProject(workingDir: string): string | null {
    const testProjects = this.findTestProjects(workingDir);
    
    if (testProjects.length > 0) {
      return testProjects[0];
    }
    
    // Fallback to any project
    return this.findAnyProject(workingDir);
  }
}