# Agent Instructions: Updating dotnet-adapter MCP Server

## Environment Setup

- **Development Repo**: `d:\mcp\dotnet-adapter`
- **Active MCP Server**: `C:\Users\evmitran\AppData\Roaming\Roo-Code\MCP\dotnet-adapter`
- **Relationship**: Active MCP server is a git clone with origin pointing to development repo

## Standard Update Workflow

**Use the deploy script:**
```powershell
cd d:\mcp\dotnet-adapter
.\deploy.ps1 -Message "Your commit message here"
```

This script automatically:
1. Commits changes in development repo
2. Pulls to active MCP server
3. Rebuilds TypeScript

## When to Rebuild

| Change Type | Rebuild? |
|-------------|----------|
| Source code (`src/*.ts`) | ✅ Yes |
| Documentation (`.md`) | ❌ No |
| Dependencies (`package.json`) | ✅ Yes (+ `npm install`) |
| Config (`tsconfig.json`) | ✅ Yes |

## Key Rules

1. Always commit in `d:\mcp\dotnet-adapter` first
2. Then pull to Roo Code MCP directory
3. Never commit directly in Roo Code MCP directory
4. Always rebuild after code changes
5. Test after deployment

## Troubleshooting

**Reset active MCP server:**
```bash
cd "C:\Users\evmitran\AppData\Roaming\Roo-Code\MCP\dotnet-adapter" && git reset --hard origin/master
```

**Clean rebuild:**
```bash
cd "C:\Users\evmitran\AppData\Roaming\Roo-Code\MCP\dotnet-adapter" && rm -rf build node_modules && npm install && npm run build