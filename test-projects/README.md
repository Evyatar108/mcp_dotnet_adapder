# Test Projects for dotnet-adapter

This directory contains .NET projects used for testing and validating the dotnet-adapter MCP server functionality.

## Projects

### TestApp
Simple console application for testing successful builds.
- **Purpose**: Validate basic build functionality
- **Expected**: Clean builds in Debug and Release

### TestProject
xUnit test project with passing tests.
- **Purpose**: Validate successful test execution
- **Tests**: 4 passing tests across 2 test classes
- **Expected**: All tests pass

### FailingTestProject
xUnit test project with intentionally failing tests.
- **Purpose**: Validate test failure reporting
- **Tests**: 5 tests (2 pass, 3 fail)
- **Expected**: Detailed failure messages with stack traces

### FailingBuildProject
Console application with compilation errors.
- **Purpose**: Validate build error reporting
- **Errors**: 7 intentional compilation errors
- **Expected**: Clear error messages with file paths and line numbers

### TestProjectWithBuildErrors
xUnit test project that fails to compile.
- **Purpose**: Validate error handling when tests can't build
- **Errors**: 2 compilation errors
- **Expected**: Build errors shown before test execution

### CoverageTestLib + CoverageTestProject
Library and test project for code coverage analysis.
- **Purpose**: Validate `dotnet_coverage` tool functionality
- **Features**:
  - CoverageTestLib: Calculator class with intentional coverage gaps
  - CoverageTestProject: MSTest project with tests
- **Expected**: Coverage summary showing percentages, detailed uncovered lines
- **MCP Tool**: Use `dotnet_coverage` with optional `namespace` or `className` parameters

### UnformattedLib
Library with intentionally poor code formatting.
- **Purpose**: Validate `dotnet_format` tool functionality
- **Features**: BadlyFormatted.cs with inconsistent indentation, spacing, and style
- **Expected**: Formatting tool detects and fixes whitespace/style issues
- **MCP Tool**: Use `dotnet_format` with `verify` parameter to check without changes

## Usage

These projects are used with the test scenarios documented in `../docs/dotnet-adapter-test-plan.md`.

## Note

This directory is excluded from the published npm package via `.gitignore` and should only be used for local development and testing.