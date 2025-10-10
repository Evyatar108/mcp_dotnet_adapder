/**
 * Generate coverage reports from parsed coverage data
 */

import { IFileSystemService } from "../../services/FileSystemService.js";
import {
  CoverageData,
  ClassCoverage,
  LineGroup,
} from "../../types/coverage.js";

/**
 * Generate formatted coverage reports
 */
export class CoverageReporter {
  constructor(private fs: IFileSystemService) {}

  /**
   * Group consecutive line numbers for better readability
   */
  private groupConsecutiveLines(lines: number[]): LineGroup[] {
    if (lines.length === 0) return [];

    const sorted = [...lines].sort((a, b) => a - b);
    const groups: LineGroup[] = [];
    let currentStart = sorted[0];
    let currentEnd = sorted[0];

    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] === currentEnd + 1) {
        currentEnd = sorted[i];
      } else {
        groups.push({ startLine: currentStart, endLine: currentEnd });
        currentStart = sorted[i];
        currentEnd = sorted[i];
      }
    }
    groups.push({ startLine: currentStart, endLine: currentEnd });

    return groups;
  }

  /**
   * Generate coverage summary
   */
  generateSummary(data: CoverageData, namespaceFilter?: string): string {
    let output = "";

    if (namespaceFilter) {
      output += `Coverage Summary for namespace: ${namespaceFilter}\n`;
    } else {
      output += "Coverage Summary: ";
      output += `${(data.overall.lineRate * 100).toFixed(1)}% line | `;
      output += `${(data.overall.branchRate * 100).toFixed(1)}% branch\n\n`;
    }

    // Filter packages by namespace if specified
    const filteredPackages = namespaceFilter
      ? data.packages.filter((pkg) => pkg.name.startsWith(namespaceFilter))
      : data.packages;

    if (filteredPackages.length === 0) {
      output += `\nNo packages found matching namespace filter: ${namespaceFilter}\n`;
      return output;
    }

    output += "By Module:\n";
    for (const pkg of filteredPackages) {
      const linePercent = (pkg.metrics.lineRate * 100).toFixed(1);
      const branchPercent = (pkg.metrics.branchRate * 100).toFixed(1);
      const warning = pkg.metrics.lineRate < 0.75 ? " ⚠️" : "";

      const paddedName = pkg.name.padEnd(40);
      output += `  ${paddedName}: ${linePercent}% line | ${branchPercent}% branch${warning}\n`;
    }

    // Find classes with lowest coverage
    const allClasses = filteredPackages.flatMap((pkg) => pkg.classes);
    if (allClasses.length > 0) {
      const lowestCoverage = allClasses
        .sort((a, b) => a.metrics.lineRate - b.metrics.lineRate)
        .slice(0, 5);

      output += "\nClasses with lowest coverage:\n";
      lowestCoverage.forEach((cls, idx) => {
        output += `  ${idx + 1}. ${cls.name} (${(
          cls.metrics.lineRate * 100
        ).toFixed(1)}%)\n`;
      });
    }

    return output;
  }

  /**
   * Generate detailed coverage view for a specific class
   */
  generateDetailedView(
    data: CoverageData,
    className: string,
    workingDir: string
  ): string {
    // Find all matching classes (partial match allowed)
    const allMatches: ClassCoverage[] = [];
    const exactMatches: ClassCoverage[] = [];

    for (const pkg of data.packages) {
      for (const cls of pkg.classes) {
        // Check for exact match first
        if (cls.name === className) {
          exactMatches.push(cls);
        } else if (
          cls.name.includes(className) ||
          cls.name.endsWith(`.${className}`)
        ) {
          allMatches.push(cls);
        }
      }
    }

    // If we have an exact match, use only that (ignoring compiler-generated nested classes)
    const matchingClasses = exactMatches.length > 0 ? exactMatches : allMatches;

    if (matchingClasses.length === 0) {
      return `Error: Class '${className}' not found in coverage data.\n\nAvailable classes:\n${data.packages
        .flatMap((pkg) => pkg.classes.map((cls) => `  - ${cls.name}`))
        .join("\n")}`;
    }

    // If multiple matches after exact match filtering, show them
    if (matchingClasses.length > 1) {
      let output = `Multiple classes match '${className}':\n\n`;
      matchingClasses.forEach((cls, idx) => {
        output += `  ${idx + 1}. ${cls.name} (${(
          cls.metrics.lineRate * 100
        ).toFixed(1)}% coverage)\n`;
      });
      output += `\nPlease provide a more specific className to view detailed coverage.\n`;
      output += `Tip: Use the full class name like 'MyNamespace.Calculator' or a more specific partial match.\n`;
      return output;
    }

    const targetClass = matchingClasses[0];

    let output = `Coverage for ${targetClass.name}:\n`;
    output += `  ${(targetClass.metrics.lineRate * 100).toFixed(1)}% line | `;
    output += `${(targetClass.metrics.branchRate * 100).toFixed(1)}% branch\n\n`;

    if (targetClass.uncoveredLines.length === 0) {
      output += "✓ All lines are covered!\n";
      return output;
    }

    output += `Uncovered Lines in ${targetClass.filename}:\n\n`;

    // Try to read source file
    const sourceFilePath = this.fs.isAbsolute(targetClass.filename)
      ? targetClass.filename
      : this.fs.join(workingDir, targetClass.filename);
    
    if (!this.fs.exists(sourceFilePath)) {
      output += `Warning: Source file not found at ${sourceFilePath}\n`;
      output += `Uncovered line numbers: ${targetClass.uncoveredLines.join(
        ", "
      )}\n`;
      return output;
    }

    const sourceLines = this.fs.readFile(sourceFilePath).split("\n");

    // Group consecutive uncovered lines
    const groups = this.groupConsecutiveLines(targetClass.uncoveredLines);

    for (const group of groups) {
      if (group.startLine === group.endLine) {
        output += `  Line ${group.startLine}:\n`;
      } else {
        output += `  Lines ${group.startLine}-${group.endLine}:\n`;
      }

      for (let i = group.startLine; i <= group.endLine; i++) {
        const lineContent = sourceLines[i - 1] || ""; // 0-indexed
        output += `    ${i}: ${lineContent}\n`;
      }
      output += "\n";
    }

    return output;
  }

  /**
   * Generate coverage view for all classes in a specific file
   */
  generateFileView(
    data: CoverageData,
    fileName: string,
    workingDir: string
  ): string {
    // Find all classes in the specified file
    const matchingClasses: ClassCoverage[] = [];

    // Normalize the fileName for comparison (handle both forward and back slashes)
    const normalizedFileName = fileName.replace(/\\/g, '/').toLowerCase();

    for (const pkg of data.packages) {
      for (const cls of pkg.classes) {
        const normalizedClassFile = cls.filename.replace(/\\/g, '/').toLowerCase();
        
        // Match if the class filename ends with the provided fileName
        // This handles cases like:
        // - User provides "LlmApiClient.cs" and file is "D:\Repos\...\LlmApiClient.cs"
        // - User provides "Services/UserService.cs" and file is "D:\Repos\...\Services\UserService.cs"
        if (normalizedClassFile.endsWith(normalizedFileName) ||
            normalizedClassFile.includes(`/${normalizedFileName}`) ||
            normalizedClassFile.includes(`\\${normalizedFileName}`)) {
          matchingClasses.push(cls);
        }
      }
    }

    if (matchingClasses.length === 0) {
      return `Error: No classes found in file '${fileName}'.\n\nTip: Use a filename like 'MyClass.cs' or a relative path like 'Services/MyClass.cs'.`;
    }

    // Filter out compiler-generated nested classes for cleaner output
    const userClasses = matchingClasses.filter(cls => !cls.name.includes('<'));
    const displayClasses = userClasses.length > 0 ? userClasses : matchingClasses;

    let output = `Coverage for file: ${fileName}\n`;
    output += `Found ${displayClasses.length} class(es)\n\n`;

    // Show summary for each class
    for (const cls of displayClasses) {
      output += `${cls.name}:\n`;
      output += `  ${(cls.metrics.lineRate * 100).toFixed(1)}% line | `;
      output += `${(cls.metrics.branchRate * 100).toFixed(1)}% branch\n`;

      if (cls.uncoveredLines.length === 0) {
        output += `  ✓ All lines are covered!\n\n`;
      } else {
        output += `  Uncovered lines: `;
        const groups = this.groupConsecutiveLines(cls.uncoveredLines);
        const groupStrings = groups.map(g =>
          g.startLine === g.endLine ? `${g.startLine}` : `${g.startLine}-${g.endLine}`
        );
        output += groupStrings.join(', ') + '\n\n';
      }
    }

    // If user wants detailed view of uncovered lines, show them
    if (displayClasses.length === 1 && displayClasses[0].uncoveredLines.length > 0) {
      const cls = displayClasses[0];
      output += `Detailed uncovered lines in ${cls.filename}:\n\n`;

      const sourceFilePath = this.fs.isAbsolute(cls.filename)
        ? cls.filename
        : this.fs.join(workingDir, cls.filename);

      if (this.fs.exists(sourceFilePath)) {
        const sourceLines = this.fs.readFile(sourceFilePath).split("\n");
        const groups = this.groupConsecutiveLines(cls.uncoveredLines);

        for (const group of groups) {
          if (group.startLine === group.endLine) {
            output += `  Line ${group.startLine}:\n`;
          } else {
            output += `  Lines ${group.startLine}-${group.endLine}:\n`;
          }

          for (let i = group.startLine; i <= group.endLine; i++) {
            const lineContent = sourceLines[i - 1] || "";
            output += `    ${i}: ${lineContent}\n`;
          }
          output += "\n";
        }
      }
    } else if (displayClasses.length > 1) {
      output += `Tip: Use 'className' parameter with a specific class name to see detailed uncovered lines.\n`;
    }

    return output;
  }
}