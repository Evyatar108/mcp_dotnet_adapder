<#
.SYNOPSIS
    Deploy dotnet-adapter changes from development repo to active MCP server.

.DESCRIPTION
    Automates the workflow of committing changes in the development repo,
    then pulling and building in the active MCP server location.

.PARAMETER Message
    The git commit message.

.EXAMPLE
    .\deploy.ps1 -Message "Fix coverage tool bug"
#>

param(
    [Parameter(Mandatory=$true)]
    [string]$Message
)

$ErrorActionPreference = "Stop"

# Paths
$devRepo = "d:\mcp\dotnet-adapter"
$activeServer = "$env:APPDATA\Roo-Code\MCP\dotnet-adapter"

Write-Host "=== Deploying dotnet-adapter ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Commit in development repo
Write-Host "Step 1: Committing changes in development repo..." -ForegroundColor Yellow
Set-Location $devRepo
git add -A
git commit -m $Message
if ($LASTEXITCODE -ne 0) {
    Write-Host "Git commit failed or nothing to commit" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Committed successfully" -ForegroundColor Green
Write-Host ""

# Step 2: Pull in active MCP server
Write-Host "Step 2: Pulling changes to active MCP server..." -ForegroundColor Yellow
Set-Location $activeServer
git pull
if ($LASTEXITCODE -ne 0) {
    Write-Host "Git pull failed" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Pulled successfully" -ForegroundColor Green
Write-Host ""

# Step 3: Build TypeScript
Write-Host "Step 3: Building TypeScript..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Built successfully" -ForegroundColor Green
Write-Host ""

Write-Host "=== Deployment Complete ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Remember to restart VS Code or toggle off and on the MCP server to load the updated MCP server binaries!" -ForegroundColor Yellow