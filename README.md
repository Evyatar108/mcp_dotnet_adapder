# dotnet-adapter MCP Server

A Model Context Protocol (MCP) server that provides token-efficient .NET build and test execution tools for Roo Code and other MCP clients.

## Features

### Build & Test Tools

- **`dotnet_build`** - Build .NET projects with error-focused output
  - Suppresses verbose build logs, shows only errors
  - Auto-discovers .sln or .csproj files
  - Supports Debug and Release configurations

- **`dotnet_test`** - Run .NET tests with filtered output
  - Filter by test method, class, or namespace
  - Shows only test results, skips verbose build output
  - Auto-discovers test projects
  - Displays detailed error information for failed tests

- **`dotnet_coverage`** - Run tests with code coverage analysis
  - Summary mode: Shows overall coverage percentages by module
  - Namespace filter: Focus on specific namespace coverage
  - Detailed mode: View uncovered lines for specific classes
  - Uses native .NET code coverage (no external packages required)

- **`dotnet_format`** - Format .NET code files automatically
  - Verify mode: Check formatting without making changes
  - Format mode: Apply formatting fixes automatically
  - Supports include parameter to format specific files
  - Uses dotnet format tool for consistent code style

### Interactive Debugging Tools ✨ NEW

- **`debug_start`** - Start debugging session (launch or attach)
  - Launch new .NET process with debugging
  - Attach to existing running process
  - Support for entry point breakpoints

- **`debug_set_breakpoint`** - Set breakpoints in source files
  - Set multiple breakpoints at once
  - Automatic breakpoint verification
  - Support for conditional breakpoints (planned)

- **`debug_continue`** - Resume execution until next breakpoint

- **`debug_step_over`** - Execute current line (step over function calls)

- **`debug_step_into`** - Step into function calls

- **`debug_step_out`** - Execute until current function returns

- **`debug_get_variables`** - Inspect local variables and arguments
  - View locals, arguments, or all variables
  - Support for expanding complex objects
  - Formatted JSON output

- **`debug_get_stacktrace`** - Get call stack at current location
  - Configurable stack depth
  - Full source location information

- **`debug_stop`** - End debugging session
  - Clean disconnect from process
  - Option to terminate debugged process
## Installation

### Prerequisites

- Node.js (v16 or later)
- .NET SDK 6.0+ installed and available in PATH
- **For coverage tool**: `dotnet-coverage` global tool (see installation command below)
- **For debugging tools**: vsdbg debugger (automatically installed with C# extension in VS Code)
- Roo Code or another MCP-compatible client

#### Installing dotnet-coverage Tool

The coverage tool requires the `dotnet-coverage` global tool to convert native .NET coverage files:

```bash
dotnet tool install --global dotnet-coverage
```

After installation, restart your terminal/IDE to ensure the tool is in your PATH.

### Installation Steps

1. **Download or clone this repository** to your MCP servers directory:
   ```bash
   # Windows
   cd "%APPDATA%\Roo-Code\MCP"
   
   # macOS/Linux
   cd ~/Library/Application\ Support/Roo-Code/MCP
   ```

2. **Install dependencies:**
   ```bash
   cd dotnet-adapter
   npm install
   ```

3. **Build the server:**
   ```bash
   npm run build
   ```

4. **Add to Roo Code MCP settings:**
   
   Open or create the MCP settings file:
   - **Windows**: `%APPDATA%\Code - Insiders\User\globalStorage\rooveterinaryinc.roo-cline\settings\mcp_settings.json`
   - **macOS**: `~/Library/Application Support/Code - Insiders/User/globalStorage/rooveterinaryinc.roo-cline/settings/mcp_settings.json`

   Add the server configuration:
   ```json
   {
     "mcpServers": {
       "dotnet-adapter": {
         "type": "stdio",
         "command": "node",
         "args": [
           "/full/path/to/dotnet-adapter/build/index.js"
         ],
         "disabled": false,
         "alwaysAllow": [],
         "disabledTools": []
       }
     }
   }
   ```

   **Important**: Replace `/full/path/to/dotnet-adapter` with the actual path:
   - Windows: `C:\\Users\\YourUsername\\AppData\\Roaming\\Roo-Code\\MCP\\dotnet-adapter`
   - macOS: `/Users/YourUsername/Library/Application Support/Roo-Code/MCP/dotnet-adapter`

5. **Restart Roo Code** to load the new MCP server.

## Usage

### Building a Project

```javascript
// Build with explicit project path
{
  "tool": "dotnet_build",
  "arguments": {
    "project": "src/MyApp/MyApp.csproj",
    "configuration": "Debug"
  }
}

// Build with auto-discovery (finds .sln or .csproj in current directory)
{
  "tool": "dotnet_build",
  "arguments": {
    "configuration": "Release"
  }
}
```

**Parameters:**
- `project` (optional): Relative or absolute path to .csproj or .sln file (if not provided, auto-discovers in current directory)
- `configuration` (optional): "Debug" or "Release" (default: "Debug")

### Running Tests

```javascript
// Run a specific test method
{
  "tool": "dotnet_test",
  "arguments": {
    "project": "tests/MyApp.Tests/MyApp.Tests.csproj",
    "testMethod": "MyTestMethod"
  }
}

// Run all tests in a class
{
  "tool": "dotnet_test",
  "arguments": {
    "project": "tests/MyApp.Tests/MyApp.Tests.csproj",
    "testClass": "MyTestClass"
  }
}

// Run all tests in a namespace
{
  "tool": "dotnet_test",
  "arguments": {
    "project": "tests/MyApp.Tests/MyApp.Tests.csproj",
    "namespace": "MyProject.Tests.Unit"
  }
}
```

**Parameters:**
- `project` (optional): Relative or absolute path to test .csproj file (if not provided, auto-discovers in current directory)
- `testMethod` (optional): Run a specific test method by exact name
- `testClass` (optional): Run all tests in a specific test class
- `namespace` (optional): Run all tests under a specific namespace

**Note**: At least one filter (testMethod, testClass, or namespace) is required.

### Running Code Coverage

```javascript
// Get overall coverage summary
{
  "tool": "dotnet_coverage",
  "arguments": {
    "project": "tests/MyApp.Tests/MyApp.Tests.csproj"
  }
}

// Filter summary by namespace
{
  "tool": "dotnet_coverage",
  "arguments": {
    "project": "tests/MyApp.Tests/MyApp.Tests.csproj",
    "namespace": "MyApp.Services"
  }
}

// View detailed uncovered lines for a specific class
{
  "tool": "dotnet_coverage",
  "arguments": {
    "project": "tests/MyApp.Tests/MyApp.Tests.csproj",
    "className": "UserService"
  }
}
```

**Parameters:**
- `project` (optional): Relative or absolute path to test .csproj file (if not provided, auto-discovers in current directory)
- `namespace` (optional): Filter summary to show only classes in this namespace
- `className` (optional): Show detailed uncovered lines for a specific class (supports partial matching)

**Notes:**
- Coverage runs all tests in the project (no test filtering)
- The tool uses native .NET code coverage (requires .NET SDK 6.0+)
- `dotnet-coverage` global tool must be installed for coverage file conversion
- If multiple classes match the `className`, you'll be prompted to be more specific

### Formatting Code

```javascript
// Verify formatting without making changes
{
  "tool": "dotnet_format",
  "arguments": {
    "project": "src/MyApp/MyApp.csproj",
    "include": "Program.cs Controllers/HomeController.cs",
    "verify": true
  }
}

// Apply formatting fixes
{
  "tool": "dotnet_format",
  "arguments": {
    "project": "src/MyApp/MyApp.csproj",
    "include": "Program.cs"
  }
}
```

**Parameters:**
- `project` (required): Path to .csproj or .sln file
- `include` (required): Space-separated list of files to format (relative to project directory)
- `verify` (optional): If true, checks formatting without making changes (default: false)

**Notes:**
- Use `verify: true` to check if files need formatting without making changes
- The tool uses `dotnet format` which respects .editorconfig settings
- Returns detailed whitespace errors when formatting issues are found

### Interactive Debugging

#### Starting a Debug Session

```javascript
// Launch mode - start new process
{
  "tool": "debug_start",
  "arguments": {
    "mode": "launch",
    "program": "d:/myapp/bin/Debug/net9.0/MyApp.dll",
    "stopAtEntry": true
  }
}

// Attach mode - connect to running process
{
  "tool": "debug_start",
  "arguments": {
    "mode": "attach",
    "processId": 12345
  }
}
```

#### Setting Breakpoints

```javascript
{
  "tool": "debug_set_breakpoint",
  "arguments": {
    "sessionId": "debug-abc123",
    "file": "d:/myapp/Program.cs",
    "lines": [25, 42, 58]
  }
}
```

#### Execution Control

```javascript
// Continue to next breakpoint
{
  "tool": "debug_continue",
  "arguments": {
    "sessionId": "debug-abc123"
  }
}

// Step over current line
{
  "tool": "debug_step_over",
  "arguments": {
    "sessionId": "debug-abc123"
  }
}

// Step into function
{
  "tool": "debug_step_into",
  "arguments": {
    "sessionId": "debug-abc123"
  }
}

// Step out of function
{
  "tool": "debug_step_out",
  "arguments": {
    "sessionId": "debug-abc123"
  }
}
```

#### Inspecting Variables

```javascript
// Get all variables
{
  "tool": "debug_get_variables",
  "arguments": {
    "sessionId": "debug-abc123"
  }
}

// Get only local variables
{
  "tool": "debug_get_variables",
  "arguments": {
    "sessionId": "debug-abc123",
    "scope": "locals"
  }
}

// Get call stack
{
  "tool": "debug_get_stacktrace",
  "arguments": {
    "sessionId": "debug-abc123",
    "maxDepth": 10
  }
}
```

#### Stopping Debugging

```javascript
// Stop and detach (process continues)
{
  "tool": "debug_stop",
  "arguments": {
    "sessionId": "debug-abc123"
  }
}

// Stop and terminate process
{
  "tool": "debug_stop",
  "arguments": {
    "sessionId": "debug-abc123",
    "terminateDebuggee": true
  }
}
```

## Output Examples

### Successful Build
```
Building: MyApp.csproj
Configuration: Debug

✓ Build completed successfully!
```

### Build with Errors
```
Building: MyApp.csproj
Configuration: Debug

Build Errors:
Program.cs(10,27): error CS0103: The name 'undeclaredVar' does not exist in the current context
Program.cs(13,9): error CS0246: The type or namespace name 'MyType' could not be found

Build failed.
```

### Passing Tests
```
Running tests from: MyTests.csproj
Filter: Test class: MyTestClass

Starting test execution, please wait...
A total of 1 test files matched the specified pattern.

Passed!  - Failed:     0, Passed:     5, Skipped:     0, Total:     5, Duration: 234 ms
```

### Failing Tests
```
Running tests from: MyTests.csproj
Filter: Test method: MyFailingTest

Starting test execution, please wait...
A total of 1 test files matched the specified pattern.
  Failed MyTests.MyFailingTest [150 ms]
  Error Message:
   Assert.Equal() Failure: Values differ
Expected: 5
Actual:   4
  Stack Trace:
     at MyTests.MyFailingTest() in /path/to/MyTests.cs:line 42

Failed!  - Failed:     1, Passed:     0, Skipped:     0, Total:     1, Duration: 150 ms
```

### Coverage Summary
```
Coverage Summary: 59.5% line | 100.0% branch

By Module:
  CoverageTestLib                         : 34.7% line | 100.0% branch ⚠️
  CoverageTestProject                     : 100.0% line | 100.0% branch

Classes with lowest coverage:
  1. CoverageTestLib.Calculator (34.7%)
  2. CoverageTestProject.CalculatorTests (100.0%)
```

### Detailed Coverage View
```
Coverage for CoverageTestLib.Calculator:
  34.7% line | 100.0% branch

Uncovered Lines in d:\mcp\test-projects\CoverageTestLib\Calculator.cs:

  Lines 18-19:
    18:         {
    19:             return 0;

  Lines 27-28:
    27:         {
    28:             throw new DivideByZeroException("Cannot divide by zero");

  Lines 34-37:
    34:     {
    35:         if (exponent == 0)
    36:         {
    37:             return 1;
```

### Multiple Class Matches
```
Multiple classes match 'Service':

  1. MyApp.Services.UserService (45.2% coverage)
  2. MyApp.Services.OrderService (78.3% coverage)
  3. MyApp.Api.Controllers.ServiceController (92.1% coverage)

Please provide a more specific className to view detailed coverage.
Tip: Use the full class name like 'MyNamespace.Calculator' or a more specific partial match.
```

### Format Verification (with issues)
```
Checking files: BadlyFormatted.cs
Project: UnformattedLib.csproj
Working directory: d:\mcp\dotnet-adapter\test-projects\UnformattedLib
Mode: Verify (no changes will be made)

⚠ Formatting changes needed!

  Formatted code file 'd:\mcp\dotnet-adapter\test-projects\UnformattedLib\BadlyFormatted.cs'.
  Formatted 1 of 5 files.
d:\mcp\dotnet-adapter\test-projects\UnformattedLib\BadlyFormatted.cs(5,1): error WHITESPACE: Fix whitespace formatting. Insert '\s\s\s\s'.
d:\mcp\dotnet-adapter\test-projects\UnformattedLib\BadlyFormatted.cs(5,19): error WHITESPACE: Fix whitespace formatting. Insert '\s'.
...

Run without 'verify' parameter to apply formatting.
```

### Format Applied Successfully
```
Formatting files: Program.cs
Project: MyApp.csproj
Working directory: d:\mcp\src\MyApp

  Formatted code file 'd:\mcp\src\MyApp\Program.cs'.
  Formatted 1 of 15 files.

✓ Formatting complete!
```

## Sharing with Others

### Option 1: Direct Directory Copy

1. Zip the entire `dotnet-adapter` directory
2. Share the zip file with your friends
3. They should extract it to their MCP servers directory
4. Follow the installation steps above (install dependencies, build, configure)

### Option 2: GitHub Repository (Recommended)

1. Create a GitHub repository for the server
2. Push the code (excluding `node_modules` and `build` directories)
3. Share the repository URL
4. Friends can clone and follow installation steps

### Option 3: npm Package (Advanced)

Publish to npm for easy installation:
```bash
npm publish
```

Then others can install with:
```bash
npm install -g dotnet-adapter-mcp
```

## Development

### Project Structure
### Project Structure
```
dotnet-adapter/
├── src/
│   ├── index.ts                    # Main server entry point
│   ├── types/                      # TypeScript type definitions
│   │   ├── common.ts              # Shared types
│   │   ├── tool.ts                # Tool interfaces
│   │   ├── coverage.ts            # Coverage-specific types
│   │   └── debug.ts               # Debug/DAP types
│   ├── services/                   # Core services
│   │   ├── ProcessExecutor.ts     # Command execution abstraction
│   │   ├── FileSystemService.ts   # File system operations
│   │   ├── ProjectDiscovery.ts    # .NET project discovery
│   │   ├── DAPClient.ts           # Debug Adapter Protocol client
│   │   ├── DebugSession.ts        # Debug session management
│   │   └── DebugSessionManager.ts # Multi-session orchestration
│   ├── tools/                      # Tool implementations
│   │   ├── base/
│   │   │   ├── BaseTool.ts        # Abstract base tool class
│   │   │   └── BaseDebugTool.ts   # Abstract base debug tool
│   │   ├── build/
│   │   │   ├── BuildOutputParser.ts
│   │   │   └── DotnetBuildTool.ts
│   │   ├── test/
│   │   │   ├── TestOutputParser.ts
│   │   │   └── DotnetTestTool.ts
│   │   ├── coverage/
│   │   │   ├── CoverageParser.ts
│   │   │   ├── CoverageReporter.ts
│   │   │   ├── CoverageConverter.ts
│   │   │   └── DotnetCoverageTool.ts
│   │   ├── format/
│   │   │   ├── FormatOutputParser.ts
│   │   │   └── DotnetFormatTool.ts
│   │   └── debug/
│   │       ├── DebugStartTool.ts
│   │       ├── DebugSetBreakpointTool.ts
│   │       ├── DebugContinueTool.ts
│   │       ├── DebugStepTool.ts
│   │       ├── DebugGetVariablesTool.ts
│   │       ├── DebugGetStackTraceTool.ts
│   │       └── DebugStopTool.ts
│   └── registry/
│       └── ToolRegistry.ts         # Dynamic tool registration
├── build/                          # Compiled JavaScript (generated)
├── test-projects/                  # Test projects for validation
├── docs/                           # Documentation
│   ├── interactive-debugging-design.md  # Debug tool design doc
│   └── refactoring-plan.md        # Architecture refactoring notes
├── package.json                    # Project metadata and dependencies
├── tsconfig.json                   # TypeScript configuration
└── README.md                       # This file
```
### Building from Source
```bash
npm run build
```

### Watch Mode (for development)
```bash
npm run watch
```

## Troubleshooting

### Server Not Appearing in Roo Code

1. Check that the path in `mcp_settings.json` is correct
2. Ensure the server was built successfully (`build/index.js` exists)
3. Restart Roo Code
4. Check Roo Code's output panel for MCP server errors

### "dotnet" Command Not Found

Ensure the .NET SDK is installed and available in your system PATH:
```bash
dotnet --version
```

### Build/Test Output Not Showing

The server filters output for token efficiency. If you need more verbose output, you can temporarily use the standard `dotnet` CLI commands directly in a terminal.

### Coverage Tool: "dotnet-coverage" Not Found

Install the global tool:
```bash
dotnet tool install --global dotnet-coverage
```

After installation, restart your terminal/IDE and try again.

### Coverage Tool: No Coverage Data

Ensure:
1. .NET SDK 6.0 or later is installed
2. Tests are executing successfully
3. The test project can generate coverage data

## Version History

- **0.4.0** - Interactive debugging support ✨
  - Added 9 interactive debugging tools using vsdbg + DAP
  - Support for breakpoints, stepping, and variable inspection
  - Session-based debugging with multiple concurrent sessions
  - Comprehensive stack trace and local variable viewing
  - Launch and attach debugging modes
  - Graceful session cleanup on shutdown

- **0.3.0** - Architecture refactoring and format tool
  - Refactored to SOLID architecture with modular design
  - Added dotnet_format tool for code formatting
  - Improved maintainability with 20 modular files
  - Enhanced extensibility through dependency injection
  - Better separation of concerns across types, services, and tools

- **0.2.0** - Coverage support
  - Added dotnet_coverage tool with three modes (summary, namespace filter, detailed class view)
  - Native .NET code coverage integration
  - Multiple class match handling
  - Token-efficient coverage output

- **0.1.0** - Initial release
  - dotnet_build tool with error-focused output
  - dotnet_test tool with flexible filtering
  - Auto-discovery of projects

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## Support

For issues or questions, please open an issue on the GitHub repository.
