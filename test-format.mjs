/**
 * Test script for dotnet_format tool changes
 */

import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function testFormatTool(testName, args) {
  return new Promise((resolve, reject) => {
    console.log(`\n=== ${testName} ===`);
    
    const proc = spawn('node', ['build/index.js'], {
      cwd: __dirname,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    proc.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    // Send the tool use request
    const request = {
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: {
        name: 'dotnet_format',
        arguments: args
      }
    };

    proc.stdin.write(JSON.stringify(request) + '\n');
    proc.stdin.end();

    proc.on('close', (code) => {
      console.log('Response:', stdout);
      if (stderr) console.log('Stderr:', stderr);
      resolve({ stdout, stderr, code });
    });

    proc.on('error', (err) => {
      reject(err);
    });
  });
}

async function runTests() {
  try {
    // Test 1: Valid file that exists
    await testFormatTool('Test 1: Format existing file', {
      project: 'test-projects/UnformattedLib/UnformattedLib.csproj',
      include: 'BadlyFormatted.cs'
    });

    // Test 2: Non-existent file (should error)
    await testFormatTool('Test 2: Non-existent file', {
      project: 'test-projects/UnformattedLib/UnformattedLib.csproj',
      include: 'NonExistent.cs'
    });

    // Test 3: Multiple files
    await testFormatTool('Test 3: Multiple files', {
      project: 'test-projects/UnformattedLib/UnformattedLib.csproj',
      include: 'BadlyFormatted.cs Class1.cs'
    });

    console.log('\n=== All tests completed ===');
  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  }
}

runTests();