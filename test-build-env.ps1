# Test script to compare build environments
Write-Host "=== Testing Build Environments ===" -ForegroundColor Cyan

# Test 1: Direct PowerShell execution
Write-Host "`n1. Testing direct PowerShell execution:" -ForegroundColor Yellow
Write-Host "Environment variables:"
Write-Host "  PATH: $($env:PATH.Split(';')[0..2] -join '; ')..."
Write-Host "  SHELL: $env:SHELL"
Write-Host "  ComSpec: $env:ComSpec"
Write-Host "  PSModulePath: $($env:PSModulePath.Split(';')[0])"

# Test 2: Check for chmod in PATH
Write-Host "`n2. Checking for chmod command:" -ForegroundColor Yellow
$chmodPath = Get-Command chmod -ErrorAction SilentlyContinue
if ($chmodPath) {
    Write-Host "  chmod found at: $($chmodPath.Source)" -ForegroundColor Green
} else {
    Write-Host "  chmod NOT found in PATH" -ForegroundColor Red
}

# Test 3: Check Git Bash
Write-Host "`n3. Checking for Git Bash:" -ForegroundColor Yellow
$gitBash = Get-Command bash -ErrorAction SilentlyContinue
if ($gitBash) {
    Write-Host "  bash found at: $($gitBash.Source)" -ForegroundColor Green
    # Check if chmod exists in Git Bash
    $chmodInBash = & bash -c "which chmod 2>/dev/null"
    if ($chmodInBash) {
        Write-Host "  chmod available in bash: $chmodInBash" -ForegroundColor Green
    }
} else {
    Write-Host "  bash NOT found" -ForegroundColor Red
}

# Test 4: Check Node.js process.env
Write-Host "`n4. Node.js environment check:" -ForegroundColor Yellow
$nodeEnvScript = @"
console.log('Node.js PATH:', process.env.PATH.split(';').slice(0, 3).join('; '));
console.log('Node.js shell:', process.env.SHELL || 'undefined');
console.log('Node.js ComSpec:', process.env.ComSpec);
"@
$nodeEnvScript | node

Write-Host "`n=== Test Complete ===" -ForegroundColor Cyan