# Publishing Guide for dotnet-adapter MCP Server

This guide covers all methods to publish and share the `dotnet-adapter` MCP server.

## Table of Contents
1. [Publishing to GitHub](#publishing-to-github)
2. [Publishing to npm](#publishing-to-npm)
3. [Creating a Release](#creating-a-release)
4. [Sharing via Direct Download](#sharing-via-direct-download)

---

## Publishing to GitHub

### Initial Setup

1. **Create a GitHub account** (if you don't have one): https://github.com/join

2. **Install Git** (if not already installed):
   - Windows: Download from https://git-scm.com/download/win
   - macOS: `brew install git` or download from https://git-scm.com/download/mac
   - Linux: `sudo apt-get install git` or equivalent

3. **Configure Git** (first time only):
   ```bash
   git config --global user.name "Your Name"
   git config --global user.email "your.email@example.com"
   ```

### Publishing Steps

1. **Navigate to the project directory:**
   ```bash
   # Windows
   cd "%APPDATA%\Roo-Code\MCP\dotnet-adapter"
   
   # macOS/Linux
   cd ~/Library/Application\ Support/Roo-Code/MCP/dotnet-adapter
   ```

2. **Initialize Git repository** (if not already done):
   ```bash
   git init
   ```

3. **Add all files:**
   ```bash
   git add .
   ```

4. **Create initial commit:**
   ```bash
   git commit -m "Initial commit: dotnet-adapter MCP server v0.1.0"
   ```

5. **Create a new repository on GitHub:**
   - Go to https://github.com/new
   - Repository name: `dotnet-adapter`
   - Description: "MCP server providing token-efficient .NET build and test tools"
   - Make it **Public** (so others can access it)
   - **Do NOT** initialize with README, .gitignore, or license (we already have these)
   - Click "Create repository"

6. **Link your local repository to GitHub:**
   ```bash
   git remote add origin https://github.com/YOUR-USERNAME/dotnet-adapter.git
   git branch -M main
   git push -u origin main
   ```
   
   Replace `YOUR-USERNAME` with your actual GitHub username.

7. **Update package.json with correct repository URL:**
   - Open `package.json`
   - Update the `repository.url` field with your actual GitHub URL
   - Update the `bugs.url` and `homepage` fields similarly
   - Commit the change:
     ```bash
     git add package.json
     git commit -m "Update repository URLs"
     git push
     ```

### Sharing the GitHub Repository

Once published, share this URL with your friends:
```
https://github.com/YOUR-USERNAME/dotnet-adapter
```

They can clone it with:
```bash
cd "%APPDATA%\Roo-Code\MCP"
git clone https://github.com/YOUR-USERNAME/dotnet-adapter.git
cd dotnet-adapter
npm install
npm run build
```

---

## Publishing to npm

Publishing to npm allows users to install with a simple `npm install` command.

### Prerequisites

1. **Create an npm account**: https://www.npmjs.com/signup

2. **Login to npm** from command line:
   ```bash
   npm login
   ```
   Enter your username, password, and email.

### Preparation

1. **Update package.json:**
   - Remove `"private": true` (if present)
   - Set your name in the `author` field:
     ```json
     "author": "Your Name <your.email@example.com>"
     ```
   - Ensure repository URL is correct
   - Make sure the package name is unique (check https://www.npmjs.com/package/dotnet-adapter)
   - If the name is taken, choose a scoped package name:
     ```json
     "name": "@yourusername/dotnet-adapter"
     ```

2. **Test the package locally:**
   ```bash
   npm pack
   ```
   This creates a `.tgz` file you can inspect.

3. **Test installation from the tarball:**
   ```bash
   npm install -g ./dotnet-adapter-0.1.0.tgz
   ```

### Publishing Steps

1. **Publish to npm:**
   ```bash
   npm publish
   ```
   
   For scoped packages (if you used `@yourusername/dotnet-adapter`):
   ```bash
   npm publish --access public
   ```

2. **Verify publication:**
   - Visit: `https://www.npmjs.com/package/dotnet-adapter` (or your package name)
   - Your package should appear within a few minutes

### Installing Published Package

Once published, users can install with:

```bash
# Global installation
npm install -g dotnet-adapter

# Or scoped package
npm install -g @yourusername/dotnet-adapter
```

The package will be installed to the global npm directory, and users will need to configure their `mcp_settings.json` with the global package path.

---

## Creating a Release

Creating GitHub releases makes it easy for users to download specific versions.

### Steps

1. **Ensure code is pushed to GitHub** (see Publishing to GitHub section)

2. **Create a Git tag:**
   ```bash
   git tag -a v0.1.0 -m "Release v0.1.0: Initial release with build and test tools"
   git push origin v0.1.0
   ```

3. **Create a release on GitHub:**
   - Go to your repository on GitHub
   - Click "Releases" on the right sidebar
   - Click "Create a new release"
   - Choose the tag you just created (`v0.1.0`)
   - Release title: `v0.1.0 - Initial Release`
   - Description: Include release notes (see template below)
   - Attach any additional files if needed
   - Click "Publish release"

### Release Notes Template

```markdown
## dotnet-adapter v0.1.0

Initial release of the dotnet-adapter MCP server.

### Features
- ✅ `dotnet_build` tool with error-focused output
- ✅ `dotnet_test` tool with flexible filtering (method, class, namespace)
- ✅ Auto-discovery of .sln and .csproj files
- ✅ Token-efficient output (errors and results only)

### Installation
1. Download the source code (zip or tar.gz)
2. Extract to your MCP directory
3. Run `npm install`
4. Run `npm run build`
5. Configure in Roo Code's mcp_settings.json

See [README.md](README.md) for detailed instructions.

### Requirements
- Node.js 16+
- .NET SDK installed and in PATH

### What's Changed
- Initial implementation of dotnet_build tool
- Initial implementation of dotnet_test tool
- Comprehensive documentation

**Full Changelog**: https://github.com/YOUR-USERNAME/dotnet-adapter/commits/v0.1.0
```

---

## Sharing via Direct Download

For quick sharing without GitHub or npm:

### Creating a Distribution Package

1. **Clean the project:**
   ```bash
   # Windows
   cd "%APPDATA%\Roo-Code\MCP\dotnet-adapter"
   rmdir /s /q node_modules
   rmdir /s /q build
   
   # macOS/Linux
   cd ~/Library/Application\ Support/Roo-Code/MCP/dotnet-adapter
   rm -rf node_modules build
   ```

2. **Create a ZIP file:**
   - Right-click the `dotnet-adapter` folder
   - Select "Send to" > "Compressed (zipped) folder"
   - Name it: `dotnet-adapter-v0.1.0.zip`

3. **Share the ZIP file:**
   - Upload to cloud storage (Google Drive, Dropbox, OneDrive)
   - Share the download link
   - Or send directly via email/messaging

### Installation Instructions for Recipients

Provide these instructions with the ZIP file:

1. Extract the ZIP file to your Roo Code MCP directory:
   - Windows: %APPDATA%\Roo-Code\MCP
   - macOS: ~/Library/Application Support/Roo-Code/MCP

2. Open a terminal in the extracted directory

3. Install dependencies:
   npm install

4. Build the server:
   npm run build

5. Go to the '...'->'MCP Servers'->'Edit Global MCP'
![alt text](images/MCP Servers Settings Route.png)

 and then add under 'mcpServers' the 'dotnet-adapter' like the following:

{
  "mcpServers": {
    "dotnet-adapter": {
      "type": "stdio",
      "command": "node",
      "args": [
        "%APPDATA%\\Roo-Code\\MCP\\dotnet-adapter\\build\\index.js"
      ],
      "disabled": false
    }
  }
}

6. Click "Refresh MCP Servers" and you should see the server.
![alt text](images/MCP Servers.png)

See README.md in the extracted folder for more details.

---

## Version Updates

When releasing a new version:

1. **Update version in package.json:**
   ```bash
   npm version patch   # 0.1.0 -> 0.1.1
   npm version minor   # 0.1.0 -> 0.2.0
   npm version major   # 0.1.0 -> 1.0.0
   ```

2. **Update CHANGELOG (create CHANGELOG.md):**
   Document what changed in the new version

3. **Commit changes:**
   ```bash
   git add .
   git commit -m "Bump version to X.Y.Z"
   git push
   ```

4. **Create and push tag:**
   ```bash
   git tag -a vX.Y.Z -m "Release vX.Y.Z: Brief description"
   git push origin vX.Y.Z
   ```

5. **Publish:**
   - To GitHub: Already done with push
   - To npm: `npm publish`
   - Create GitHub Release: Follow "Creating a Release" steps above

---

## Troubleshooting

### "Permission denied" when publishing to npm
- Run: `npm login` to ensure you're logged in
- Check that you have permission to publish the package name

### "Package already exists" on npm
- Choose a different package name
- Use a scoped package: `@yourusername/dotnet-adapter`

### Git push fails
- Ensure you have permission to push to the repository
- Check if you need to authenticate with GitHub
- Consider using SSH keys for easier authentication: https://docs.github.com/en/authentication/connecting-to-github-with-ssh

### Build folder is too large for npm
- The `.gitignore` and `.npmignore` should exclude `node_modules` and development files
- Only the `build` folder and essential files should be included (see `files` in package.json)

---

## Best Practices

1. **Always test before publishing:**
   - Run `npm run build` successfully
   - Test the tools work correctly
   - Verify README is up to date

2. **Use semantic versioning:**
   - MAJOR: Breaking changes
   - MINOR: New features (backward compatible)
   - PATCH: Bug fixes

3. **Document changes:**
   - Update README for new features
   - Maintain a CHANGELOG
   - Write clear commit messages

4. **Tag releases:**
   - Always tag releases in Git
   - Use annotated tags with descriptions

5. **Keep dependencies updated:**
   ```bash
   npm outdated
   npm update
   ```

---

## Support & Community

After publishing:
- Monitor GitHub issues
- Respond to questions
- Accept pull requests from contributors
- Update documentation based on user feedback

Happy publishing! 🚀