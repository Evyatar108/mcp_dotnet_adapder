/**
 * Parser for Cobertura coverage XML files
 */

import { parseStringPromise } from "xml2js";
import { IFileSystemService } from "../../services/FileSystemService.js";
import {
  CoverageData,
  CoverageMetrics,
  PackageCoverage,
  ClassCoverage,
} from "../../types/coverage.js";

/**
 * Parse Cobertura XML coverage files
 */
export class CoverageParser {
  constructor(private fs: IFileSystemService) {}

  /**
   * Find coverage.cobertura.xml file in directory (recursive)
   */
  findCoverageFile(directory: string): string | null {
    try {
      const files = this.fs.readDir(directory);
      for (const file of files) {
        const fullPath = this.fs.join(directory, file);
        const stat = this.fs.stat(fullPath);

        if (stat.isDirectory()) {
          const found = this.findCoverageFile(fullPath);
          if (found) return found;
        } else if (file === "coverage.cobertura.xml") {
          return fullPath;
        }
      }
    } catch (error) {
      // Directory not accessible
    }
    return null;
  }

  /**
   * Parse Cobertura XML coverage file
   */
  async parse(xmlPath: string): Promise<CoverageData> {
    const xmlContent = this.fs.readFile(xmlPath);
    const parsed = await parseStringPromise(xmlContent);

    const coverage = parsed.coverage;
    const overall: CoverageMetrics = {
      lineRate: parseFloat(coverage.$["line-rate"]),
      branchRate: parseFloat(coverage.$["branch-rate"]),
    };

    const packages: PackageCoverage[] = [];
    if (
      coverage.packages &&
      coverage.packages[0] &&
      coverage.packages[0].package
    ) {
      for (const pkg of coverage.packages[0].package) {
        const classes: ClassCoverage[] = [];

        if (pkg.classes && pkg.classes[0] && pkg.classes[0].class) {
          for (const cls of pkg.classes[0].class) {
            const uncoveredLines: number[] = [];

            if (cls.lines && cls.lines[0] && cls.lines[0].line) {
              for (const line of cls.lines[0].line) {
                if (line.$.hits === "0") {
                  uncoveredLines.push(parseInt(line.$.number));
                }
              }
            }

            classes.push({
              name: cls.$.name,
              filename: cls.$.filename,
              metrics: {
                lineRate: parseFloat(cls.$["line-rate"]),
                branchRate: parseFloat(cls.$["branch-rate"]),
              },
              uncoveredLines,
            });
          }
        }

        packages.push({
          name: pkg.$.name,
          metrics: {
            lineRate: parseFloat(pkg.$["line-rate"]),
            branchRate: parseFloat(pkg.$["branch-rate"]),
          },
          classes,
        });
      }
    }

    return { overall, packages };
  }
}