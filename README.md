# dotnet-adapter MCP Server

A Model Context Protocol (MCP) server that provides token-efficient .NET build and test execution tools for Roo Code and other MCP clients.

## Features

- **`dotnet_build`** - Build .NET projects with error-focused output
  - Suppresses verbose build logs, shows only errors
  - Auto-discovers .sln or .csproj files
  - Supports Debug and Release configurations

- **`dotnet_test`** - Run .NET tests with filtered output
  - Filter by test method, class, or namespace
  - Shows only test results, skips verbose build output
  - Auto-discovers test projects
  - Displays detailed error information for failed tests

## Installation

### Prerequisites

- Node.js (v16 or later)
- .NET SDK installed and available in PATH
- Roo Code or another MCP-compatible client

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
    "configuration": "Debug",
    "workingDirectory": "/path/to/solution"
  }
}

// Build with auto-discovery (finds .sln or .csproj in working directory)
{
  "tool": "dotnet_build",
  "arguments": {
    "configuration": "Release",
    "workingDirectory": "/path/to/project"
  }
}
```

**Parameters:**
- `project` (optional): Path to .csproj or .sln file relative to working directory
- `configuration` (optional): "Debug" or "Release" (default: "Debug")
- `workingDirectory` (optional): Working directory for the build command (default: current directory)

### Running Tests

```javascript
// Run a specific test method
{
  "tool": "dotnet_test",
  "arguments": {
    "testMethod": "MyTestMethod",
    "workingDirectory": "/path/to/test-project"
  }
}

// Run all tests in a class
{
  "tool": "dotnet_test",
  "arguments": {
    "testClass": "MyTestClass",
    "workingDirectory": "/path/to/test-project"
  }
}

// Run all tests in a namespace
{
  "tool": "dotnet_test",
  "arguments": {
    "namespace": "MyProject.Tests.Unit",
    "workingDirectory": "/path/to/test-project"
  }
}
```

**Parameters:**
- `project` (optional): Path to test .csproj file
- `testMethod` (optional): Run a specific test method by exact name
- `testClass` (optional): Run all tests in a specific test class
- `namespace` (optional): Run all tests under a specific namespace
- `workingDirectory` (optional): Working directory for the test command

**Note**: At least one filter (testMethod, testClass, or namespace) is required.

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
```
dotnet-adapter/
├── src/
│   └── index.ts          # Main server implementation
├── build/                # Compiled JavaScript (generated)
├── package.json          # Project metadata and dependencies
├── tsconfig.json         # TypeScript configuration
└── README.md            # This file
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

## Version History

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
