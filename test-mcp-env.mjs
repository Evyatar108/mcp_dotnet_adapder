// Test script to verify MCP server environment
import { spawn } from 'child_process';

console.log('=== Testing MCP Server Environment ===\n');

// Simulate what the MCP server does
console.log('1. Current process.env.PATH:');
console.log(process.env.PATH.split(';').slice(0, 5).join('\n'));

console.log('\n2. Testing spawn with shell: powershell.exe and env: process.env:');
const proc = spawn('dotnet', ['--version'], {
  cwd: 'D:\\MyRepos\\HighlightsLocalTools\\LocalHighlightsTools',
  shell: 'powershell.exe',
  env: process.env
});

proc.stdout.on('data', (data) => {
  console.log('stdout:', data.toString());
});

proc.stderr.on('data', (data) => {
  console.log('stderr:', data.toString());
});

proc.on('close', (code) => {
  console.log(`\nProcess exited with code: ${code}`);
  
  // Now try a simple build
  console.log('\n3. Testing actual build:');
  const buildProc = spawn('dotnet', [
    'build',
    'LocalHighlightsTools.csproj',
    '--configuration', 'Debug',
    '--verbosity', 'minimal',
    '--no-restore'
  ], {
    cwd: 'D:\\MyRepos\\HighlightsLocalTools\\LocalHighlightsTools',
    shell: 'powershell.exe',
    env: process.env
  });
  
  buildProc.stdout.on('data', (data) => {
    console.log(data.toString());
  });
  
  buildProc.stderr.on('data', (data) => {
    console.error(data.toString());
  });
  
  buildProc.on('close', (code) => {
    console.log(`\nBuild exited with code: ${code}`);
  });
});