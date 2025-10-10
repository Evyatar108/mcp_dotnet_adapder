<#
.SYNOPSIS
    Build script for TuringBot project with error-focused output.

.DESCRIPTION
    Builds the TuringBot test project and outputs only build errors for quick debugging.
    Suppresses normal build output and focuses on error messages.

.PARAMETER Project
    The project file to build. Defaults to the UnitTests project.
    Example: -Project "tests/UnitTests/Microsoft.Falcon.TuringBot.UnitTests.csproj"

.PARAMETER Configuration
    Build configuration (Debug or Release). Defaults to Debug.

.PARAMETER Help
    Display this help information.

.EXAMPLE
    .\run-build.ps1
    Build the default test project and show only errors.

.EXAMPLE
    .\run-build.ps1 -Configuration Release
    Build in Release mode.

.EXAMPLE
    .\run-build.ps1 -Project "src/Service/Microsoft.Falcon.TuringBot.Service.csproj"
    Build a specific project file.
#>

param(
    [Parameter(Mandatory=$false)]
    [string]$Project = "tests/UnitTests/Microsoft.Falcon.TuringBot.UnitTests.csproj",
    
    [Parameter(Mandatory=$false)]
    [ValidateSet("Debug", "Release")]
    [string]$Configuration = "Debug",
    
    [Parameter(Mandatory=$false)]
    [switch]$Help
)

# Display help if requested
if ($Help) {
    Get-Help $MyInvocation.MyCommand.Path -Detailed
    exit 0
}

# Validate project file exists
if (-not (Test-Path $Project)) {
    Write-Host "Error: Project file not found: $Project" -ForegroundColor Red
    exit 1
}

Write-Host "Building project: $Project" -ForegroundColor Cyan
Write-Host "Configuration: $Configuration" -ForegroundColor Gray
Write-Host "" # Empty line for readability

# Build command arguments
$buildArgs = @(
    "build",
    $Project,
    "--configuration", $Configuration,
    "--verbosity", "minimal",
    "--no-restore"
)

# Run the build and capture all output
$output = & dotnet $buildArgs 2>&1 | Out-String

# Split into lines
$lines = $output -split "`r?`n"

# Track if we found any errors
$hasErrors = $false

# Output only error lines
foreach ($line in $lines) {
    if ($line -like "*: error *") {
        Write-Host $line -ForegroundColor Red
        $hasErrors = $true
    }
}

# If no errors were found, show success message
if (-not $hasErrors) {
    Write-Host ""
    Write-Host "Build completed successfully!" -ForegroundColor Green
}
else {
    Write-Host ""
    Write-Host "Build failed. See errors above." -ForegroundColor Red
    exit 1
}
