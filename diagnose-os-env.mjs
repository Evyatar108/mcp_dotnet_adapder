// Diagnostic script to understand why OS environment variable isn't set in MCP server
import { spawn } from 'child_process';

console.log('=== Diagnosing OS Environment Variable ===\n');

console.log('1. Node.js process.env.OS:');
console.log(`   OS = "${process.env.OS}"`);
console.log(`   ComSpec = "${process.env.ComSpec}"`);

console.log('\n2. Testing spawn with shell: powershell.exe and env: process.env:');
const proc1 = spawn('powershell.exe', ['-Command', 'echo "OS=$env:OS"'], {
  env: process.env
});

proc1.stdout.on('data', (data) => {
  console.log(`   ${data.toString().trim()}`);
});

proc1.on('close', () => {
  console.log('\n3. Testing spawn with shell: powershell.exe WITHOUT env:');
  const proc2 = spawn('powershell.exe', ['-Command', 'echo "OS=$env:OS"'], {
    // No env specified - uses default
  });
  
  proc2.stdout.on('data', (data) => {
    console.log(`   ${data.toString().trim()}`);
  });
  
  proc2.on('close', () => {
    console.log('\n4. Testing what dotnet sees with different configurations:');
    
    console.log('\n   a) With env: process.env:');
    const dotnet1 = spawn('dotnet', ['--list-sdks'], {
      shell: 'powershell.exe',
      env: process.env
    });
    
    dotnet1.on('close', (code1) => {
      console.log(`      dotnet exited with code: ${code1}`);
      
      console.log('\n   b) Without env (default):');
      const dotnet2 = spawn('dotnet', ['--list-sdks'], {
        shell: 'powershell.exe'
      });
      
      dotnet2.on('close', (code2) => {
        console.log(`      dotnet exited with code: ${code2}`);
        
        console.log('\n5. Key finding:');
        console.log('   When env is NOT specified, spawn() creates a minimal environment');
        console.log('   that may not include OS, which MSBuild uses to detect Windows.');
        console.log('   Solution: Always pass env: process.env OR explicitly set /p:OS=Windows_NT');
      });
    });
  });
});