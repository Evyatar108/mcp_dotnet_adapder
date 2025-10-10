#!/usr/bin/env node

/**
 * Direct test of dotnet_coverage tool
 * Tests the exact input that failed
 */

import { DotnetProcessExecutor } from './build/services/ProcessExecutor.js';
import { FileSystemService } from './build/services/FileSystemService.js';
import { ProjectDiscovery } from './build/services/ProjectDiscovery.js';
import { DotnetCoverageTool } from './build/tools/coverage/DotnetCoverageTool.js';

async function main() {
  console.log('=== Direct dotnet_coverage Tool Test ===\n');
  
  // Initialize services
  const executor = new DotnetProcessExecutor();
  const fs = new FileSystemService();
  const projectDiscovery = new ProjectDiscovery(fs);
  
  // Create tool instance
  const tool = new DotnetCoverageTool(executor, fs, projectDiscovery);
  
  // The exact input that failed - now with full class name
  const args = {
    project: "D:\\Repos\\TmrEnrichment\\sources\\dev\\TmrEnrichment\\ServicesCommon.UnitTest\\ServicesCommon.UnitTest.csproj",
    className: "Microsoft.ServicesCommon.Clients.LLM.LlmApiClient"
  };
  
  const workingDir = process.cwd();
  
  console.log('Tool:', tool.name);
  console.log('Arguments:', JSON.stringify(args, null, 2));
  console.log('Working Directory:', workingDir);
  console.log('\n--- Executing tool ---\n');
  
  try {
    const startTime = Date.now();
    const result = await tool.execute(args, workingDir);
    const endTime = Date.now();
    
    console.log('\n--- Result ---');
    console.log('Duration:', (endTime - startTime) / 1000, 'seconds');
    console.log('Success:', !result.isError);
    console.log('\nContent:');
    console.log(result.content[0].text);
    
  } catch (error) {
    console.error('\n--- Error ---');
    console.error('Error type:', error.constructor.name);
    console.error('Error message:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

main().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});