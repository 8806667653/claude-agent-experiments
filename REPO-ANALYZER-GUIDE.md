# Repository Analyzer Agent Guide

A powerful AI agent that can analyze entire codebases and provide comprehensive feedback using Claude AI.

## 🚀 Quick Start

### Basic Analysis
```bash
# Analyze any repository
node repo-analyzer-agent.js /path/to/your/repo

# Analyze current directory
node repo-analyzer-agent.js .

# Using npm script
npm run analyze /path/to/your/repo
```

### With Custom Query
```bash
# Ask a specific question about the codebase
node repo-analyzer-agent.js /path/to/repo --query "Find all security vulnerabilities"

# Other query examples
node repo-analyzer-agent.js ~/my-project --query "How is authentication implemented?"
node repo-analyzer-agent.js ../app --query "What are the main performance bottlenecks?"
node repo-analyzer-agent.js . --query "Suggest architectural improvements"
```

### Interactive Mode
```bash
# Start interactive analysis session
node repo-analyzer-agent.js /path/to/repo --interactive

# Commands in interactive mode:
#   /exit  - Exit the session
#   /clear - Clear conversation history
#   /files - List repository files
```

## 📊 What It Analyzes

The agent provides comprehensive analysis covering:

1. **Project Overview**
   - Purpose and functionality
   - Technology stack
   - Architecture patterns

2. **Code Structure**
   - Directory organization
   - File relationships
   - Module dependencies

3. **Code Quality**
   - Best practices compliance
   - Code patterns and anti-patterns
   - Maintainability issues

4. **Security**
   - Potential vulnerabilities
   - Security best practices
   - Exposed secrets or credentials

5. **Performance**
   - Performance bottlenecks
   - Optimization opportunities
   - Resource usage patterns

6. **Recommendations**
   - Specific improvements
   - Refactoring suggestions
   - Best practices to adopt

## 🛠️ How It Works

The agent uses Claude's **tool use** capabilities to explore your codebase:

### Available Tools

1. **`read_file`** - Reads specific files
   ```javascript
   // Agent can request to read files
   { file_path: "src/main.js" }
   ```

2. **`list_directory`** - Lists directory contents
   ```javascript
   // Agent can explore directory structure
   { dir_path: "src/" }
   ```

3. **`search_code`** - Searches for patterns
   ```javascript
   // Agent can search across all files
   { pattern: "password" }
   ```

4. **`get_file_stats`** - Gets repository statistics
   ```javascript
   // Agent can get overview statistics
   {}
   ```

### Intelligent Analysis Flow

1. **Initial Scan**: Scans repository structure and identifies relevant files
2. **Strategic Exploration**: Agent decides which files to read based on your query
3. **Pattern Recognition**: Searches for specific patterns when needed
4. **Synthesis**: Combines findings into comprehensive report

## ⚙️ Configuration

### Customization Options

You can customize the agent's behavior by modifying the constructor options:

```javascript
const agent = new RepoAnalyzerAgent({
  maxFileSize: 100000,      // Max file size in bytes (default: 100KB)
  maxFiles: 20,             // Max files to analyze (default: 20)
  ignorePatterns: [         // Patterns to ignore
    'node_modules',
    '.git',
    'dist',
    // ... add your own
  ],
  fileExtensions: [         // File types to analyze
    '.js', '.jsx',
    '.py', '.java',
    // ... add your own
  ],
});
```

### Default Ignored Patterns

- `node_modules/`
- `.git/`
- `.env`
- `package-lock.json`
- `dist/`, `build/`, `coverage/`
- `.next/`, `__pycache__/`
- `.venv/`, `venv/`
- `*.log`, `*.min.js`, `*.map`

### Supported File Types

JavaScript/TypeScript: `.js`, `.jsx`, `.ts`, `.tsx`
Python: `.py`
Java: `.java`
Go: `.go`
Rust: `.rs`
C/C++: `.c`, `.cpp`, `.h`, `.hpp`
Ruby: `.rb`
PHP: `.php`
Swift: `.swift`
Kotlin: `.kt`
Config: `.json`, `.yaml`, `.yml`
Scripts: `.sh`, `.bash`
SQL: `.sql`
Docs: `.md`

## 💡 Example Use Cases

### 1. New Project Onboarding
```bash
node repo-analyzer-agent.js ~/new-project --query "Explain the architecture and how to get started"
```

### 2. Security Audit
```bash
node repo-analyzer-agent.js . --query "Perform a security audit and find vulnerabilities"
```

### 3. Code Review
```bash
node repo-analyzer-agent.js ../team-repo --query "Review code quality and suggest improvements"
```

### 4. Refactoring Help
```bash
node repo-analyzer-agent.js . --query "Identify code smells and suggest refactoring"
```

### 5. Documentation Generation
```bash
node repo-analyzer-agent.js . --query "Generate comprehensive documentation for this project"
```

### 6. Migration Planning
```bash
node repo-analyzer-agent.js . --query "Help me plan migration from JavaScript to TypeScript"
```

### 7. Performance Optimization
```bash
node repo-analyzer-agent.js . --query "Find performance bottlenecks and optimization opportunities"
```

### 8. Interactive Exploration
```bash
node repo-analyzer-agent.js ~/complex-project --interactive

# Then ask follow-up questions:
# "Show me the authentication flow"
# "Find all database queries"
# "Explain the API routes"
# "Where is error handling implemented?"
```

## 📝 Example Output

```
================================================================================
📋 REPOSITORY ANALYSIS REPORT
================================================================================

## Overview
This is a full-stack e-commerce application built with React and Node.js...

## Architecture
The project follows a client-server architecture with:
- Frontend: React with Redux for state management
- Backend: Express.js REST API
- Database: PostgreSQL with Sequelize ORM

## Code Quality Findings

### Strengths
✅ Well-organized directory structure
✅ Comprehensive error handling
✅ Good test coverage (85%)

### Areas for Improvement
⚠️  Inconsistent naming conventions in user-service.js
⚠️  Large component files (UserDashboard.jsx is 450 lines)
⚠️  Missing input validation in 3 API endpoints

## Security Concerns
🔒 Critical: API keys exposed in config.js (line 15)
🔒 High: SQL injection vulnerability in search.js (line 42)
🔒 Medium: Weak password requirements

## Recommendations
1. Move API keys to environment variables
2. Use parameterized queries for database operations
3. Refactor large components into smaller units
4. Add input validation middleware
5. Implement rate limiting on API endpoints

================================================================================
```

## 🎯 Pro Tips

1. **Be Specific**: More specific queries get better results
   - Good: "Find memory leaks in the user service"
   - Avoid: "Check the code"

2. **Use Interactive Mode**: For complex projects, interactive mode lets you drill down into specific areas

3. **Start Broad, Then Narrow**: Let the agent do a general analysis first, then ask follow-up questions

4. **Combine with Other Tools**: Use alongside your IDE and other analysis tools for comprehensive insights

5. **Trust but Verify**: The agent provides suggestions, but always review recommendations before implementing

## 🔧 Troubleshooting

### "Too many files" warning
- Reduce `maxFiles` in configuration
- Use more specific queries
- Analyze subdirectories separately

### "File too large" messages
- Increase `maxFileSize` if needed
- Large files show only first 50 lines

### Agent takes too long
- The agent makes multiple tool calls to explore the codebase
- Complex queries may take 30-60 seconds
- Interactive mode is faster for follow-up questions

### Out of context tokens
- Analyze smaller sections of the codebase
- Use more focused queries
- Clear history in interactive mode (`/clear`)

## 📊 Limitations

- Analyzes up to 20 files by default (configurable)
- Files larger than 100KB are truncated
- Maximum 10 iterations per analysis
- Does not execute code (static analysis only)
- Works best with text-based code files

## 🚀 Next Steps

1. **Try it on your projects**: Start with a small project to understand the output
2. **Experiment with queries**: Different queries yield different insights
3. **Integrate into workflow**: Use for code reviews, onboarding, audits
4. **Customize for your stack**: Add your file types and patterns
5. **Build custom agents**: Use this as a template for specialized agents

## 🤝 Integration Examples

### Git Pre-commit Hook
```bash
#!/bin/bash
# .git/hooks/pre-commit
node repo-analyzer-agent.js . --query "Quick security check on staged files"
```

### CI/CD Pipeline
```yaml
# .github/workflows/code-analysis.yml
- name: Analyze Code
  run: node repo-analyzer-agent.js . --query "Find issues in changed files"
```

### VS Code Task
```json
{
  "label": "Analyze Current Project",
  "type": "shell",
  "command": "node ${workspaceFolder}/repo-analyzer-agent.js ${workspaceFolder}"
}
```

## 📚 More Examples

Check the other agents in this project:
- `basic-chat.js` - Simple Claude interactions
- `tool-use-agent.js` - Function calling basics
- `conversation-agent.js` - Interactive chat with memory
- `code-review-agent.js` - Single file reviews

---

**Need help?** Check the [QUICKSTART.md](./QUICKSTART.md) for setup instructions.

