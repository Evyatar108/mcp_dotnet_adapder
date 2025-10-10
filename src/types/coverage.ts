/**
 * Coverage-specific types
 */

/**
 * Coverage metrics for lines and branches
 */
export interface CoverageMetrics {
  lineRate: number;
  branchRate: number;
}

/**
 * Coverage information for a single class
 */
export interface ClassCoverage {
  name: string;
  filename: string;
  metrics: CoverageMetrics;
  uncoveredLines: number[];
}

/**
 * Coverage information for a package/namespace
 */
export interface PackageCoverage {
  name: string;
  metrics: CoverageMetrics;
  classes: ClassCoverage[];
}

/**
 * Complete coverage data from Cobertura XML
 */
export interface CoverageData {
  overall: CoverageMetrics;
  packages: PackageCoverage[];
}

/**
 * Line range for grouping consecutive lines
 */
export interface LineGroup {
  startLine: number;
  endLine: number;
}