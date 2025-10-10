// Test what MSBuild actually sees for $(OS) property
import { spawn } from 'child_process';
import { writeFileSync, unlinkSync } from 'fs';

// Create a test project that prints the OS property
const testProject = `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net8.0</TargetFramework>
  </PropertyGroup>
  <Target Name="PrintOS" BeforeTargets="Build">
    <Message Text="MSBuild sees: OS='$(OS)'" Importance="high" />
    <Message Text="MSBuild sees: ComSpec='$(ComSpec)'" Importance="high" />
  </Target>
</Project>`;

writeFileSync('test-os.csproj', testProject);

console.log('=== Testing what MSBuild sees for $(OS) ===\n');

console.log('1. With shell: powershell.exe and env: process.env:');
const proc1 = spawn('dotnet', ['build', 'test-os.csproj', '--verbosity', 'minimal'], {
  shell: 'powershell.exe',
  env: process.env
});

let output1 = '';
proc1.stdout.on('data', (data) => output1 += data.toString());
proc1.stderr.on('data', (data) => output1 += data.toString());

proc1.on('close', () => {
  console.log(output1);
  
  console.log('\n2. With shell: powershell.exe WITHOUT env:');
  const proc2 = spawn('dotnet', ['build', 'test-os.csproj', '--verbosity', 'minimal'], {
    shell: 'powershell.exe'
  });
  
  let output2 = '';
  proc2.stdout.on('data', (data) => output2 += data.toString());
  proc2.stderr.on('data', (data) => output2 += data.toString());
  
  proc2.on('close', () => {
    console.log(output2);
    
    // Cleanup
    try {
      unlinkSync('test-os.csproj');
      console.log('\nTest file cleaned up.');
    } catch (e) {}
  });
});