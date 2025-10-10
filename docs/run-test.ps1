<#
.SYNOPSIS
    Enhanced test runner for TuringBot unit tests with flexible filtering options.

.DESCRIPTION
    Runs unit tests from the TuringBot test project with support for multiple filtering strategies:
    - Single test method execution
    - Test class execution
    - Namespace filtering

.PARAMETER TestMethod
    Run a specific test method by exact name.
    Example: -TestMethod "LogValidationIssues_WithViolations_LogsSummary"

.PARAMETER TestClass
    Run all tests in a specific test class.
    Example: -TestClass "OpenAIApiValidationLoggerTests"

.PARAMETER Namespace
    Run all tests under a specific namespace.
    Example: -Namespace "UnitTests.Utils.OpenAIApiValidation"

.PARAMETER Help
    Display this help information.

.EXAMPLE
    .\run-test.ps1 -TestMethod "MyTestMethod"
    Run a specific test method.

.EXAMPLE
    .\run-test.ps1 -TestClass "MyTestClass"
    Run all tests in a class.

.EXAMPLE
    .\run-test.ps1 -Namespace "UnitTests.Utils"
    Run all tests in a namespace.
#>

param(
    [Parameter(Mandatory=$false)]
    [string]$TestMethod,
    
    [Parameter(Mandatory=$false)]
    [string]$TestClass,
    
    [Parameter(Mandatory=$false)]
    [string]$Namespace,
    
    [Parameter(Mandatory=$false)]
    [switch]$Help
)

# Display help if requested
if ($Help) {
    Get-Help $MyInvocation.MyCommand.Path -Detailed
    exit 0
}

# Validate that at least one filter parameter is provided
$filterProvided = $TestMethod -or $TestClass -or $Namespace
if (-not $filterProvided) {
    Write-Host "Error: At least one filter parameter must be provided." -ForegroundColor Red
    Write-Host ""
    Write-Host "Available parameters:" -ForegroundColor Yellow
    Write-Host "  -TestMethod   Run a specific test method"
    Write-Host "  -TestClass    Run all tests in a class"
    Write-Host "  -Namespace    Run all tests in a namespace"
    Write-Host ""
    Write-Host "Use -Help for detailed usage information."
    exit 1
}

# Build the filter string based on provided parameters
$filter = ""
if ($TestMethod) {
    # Exact match for method name (but allows any namespace/class prefix)
    $filter = "FullyQualifiedName~.$TestMethod"
    Write-Host "Running test method: $TestMethod" -ForegroundColor Cyan
}
elseif ($TestClass) {
    # Match class name with any namespace prefix
    $filter = "FullyQualifiedName~.$TestClass."
    Write-Host "Running test class: $TestClass" -ForegroundColor Cyan
}
elseif ($Namespace) {
    # Match namespace prefix
    $filter = "FullyQualifiedName~$Namespace"
    Write-Host "Running tests in namespace: $Namespace" -ForegroundColor Cyan
}

# Build command arguments
$testArgs = @(
    "test",
    "tests/UnitTests/Microsoft.Falcon.TuringBot.UnitTests.csproj",
    "--filter", $filter,
    "--verbosity", "minimal",
    "--no-restore"
)

Write-Host "Building project before test execution" -ForegroundColor Gray

Write-Host "" # Empty line for readability

# Run the test and capture all output
$output = & dotnet $testArgs 2>&1 | Out-String

# Split into lines
$lines = $output -split "`r?`n"

# Find the start line (where actual test execution begins)
$startIdx = -1
for ($i = 0; $i -lt $lines.Count; $i++) {
    if ($lines[$i] -like "*Starting test execution, please wait...*") {
        $startIdx = $i
        break
    }
}

# Output from the start line onwards, but also include any error lines before it
if ($startIdx -ge 0) {
    # First, output any lines containing ": error" that appear before test execution
    for ($i = 0; $i -lt $startIdx; $i++) {
        if ($lines[$i] -like "*: error *") {
            Write-Host $lines[$i] -ForegroundColor Red
        }
    }
    
    # Then output from test execution onwards
    for ($i = $startIdx; $i -lt $lines.Count; $i++) {
        Write-Host $lines[$i]
    }
} else {
    # If pattern not found, output everything (likely an error occurred)
    Write-Host $output
}

# Check for common error patterns and provide helpful feedback
if ($output -like "*No test matches the given testcase filter*") {
    Write-Host ""
    Write-Host "No tests found matching the filter criteria." -ForegroundColor Yellow
    Write-Host "Tips:" -ForegroundColor Yellow
    Write-Host "  - Check spelling of test/class/namespace name"
    Write-Host "  - Verify the test exists in the project"
}