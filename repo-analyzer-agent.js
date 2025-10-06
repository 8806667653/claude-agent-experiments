// Repository Analyzer Agent - Analyzes entire repositories with AI
require('dotenv').config();
const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs').promises;
const path = require('path');

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

class RepoAnalyzerAgent {
  constructor(options = {}) {
    this.maxFileSize = options.maxFileSize || 100000; // 100KB per file
    this.maxFiles = options.maxFiles || 20; // Limit files for analysis
    this.ignorePatterns = options.ignorePatterns || [
      'node_modules',
      '.git',
      '.env',
      'package-lock.json',
      'dist',
      'build',
      'coverage',
      '.next',
      '__pycache__',
      '.pytest_cache',
      '.venv',
      'venv',
      '*.log',
      '*.min.js',
      '*.map',
    ];
    
    this.fileExtensions = options.fileExtensions || [
      '.js', '.jsx', '.ts', '.tsx',
      '.py', '.java', '.go', '.rs',
      '.c', '.cpp', '.h', '.hpp',
      '.rb', '.php', '.swift', '.kt',
      '.md', '.json', '.yaml', '.yml',
      '.sql', '.sh', '.bash',
    ];

    this.tools = this.defineTools();
    this.conversationHistory = [];
  }

  defineTools() {
    return [
      {
        name: 'read_file',
        description: 'Read the contents of a specific file in the repository',
        input_schema: {
          type: 'object',
          properties: {
            file_path: {
              type: 'string',
              description: 'Relative path to the file from repository root',
            },
          },
          required: ['file_path'],
        },
      },
      {
        name: 'list_directory',
        description: 'List files and directories in a specific path',
        input_schema: {
          type: 'object',
          properties: {
            dir_path: {
              type: 'string',
              description: 'Relative path to the directory from repository root',
            },
          },
          required: ['dir_path'],
        },
      },
      {
        name: 'search_code',
        description: 'Search for a pattern or keyword across all files in the repository',
        input_schema: {
          type: 'object',
          properties: {
            pattern: {
              type: 'string',
              description: 'The text pattern or keyword to search for',
            },
          },
          required: ['pattern'],
        },
      },
      {
        name: 'get_file_stats',
        description: 'Get statistics about the repository (file counts, languages, sizes)',
        input_schema: {
          type: 'object',
          properties: {},
        },
      },
    ];
  }

  shouldIgnore(filePath) {
    return this.ignorePatterns.some(pattern => {
      if (pattern.startsWith('*.')) {
        return filePath.endsWith(pattern.slice(1));
      }
      return filePath.includes(pattern);
    });
  }

  hasValidExtension(filePath) {
    return this.fileExtensions.some(ext => filePath.endsWith(ext));
  }

  async scanDirectory(dirPath) {
    const files = [];
    
    async function traverse(currentPath) {
      try {
        const entries = await fs.readdir(currentPath, { withFileTypes: true });
        
        for (const entry of entries) {
          const fullPath = path.join(currentPath, entry.name);
          const relativePath = path.relative(dirPath, fullPath);
          
          if (entry.isDirectory()) {
            await traverse(fullPath);
          } else if (entry.isFile()) {
            files.push({
              path: fullPath,
              relativePath: relativePath,
              name: entry.name,
            });
          }
        }
      } catch (error) {
        console.error(`Error scanning ${currentPath}:`, error.message);
      }
    }
    
    await traverse(dirPath);
    return files;
  }

  async getRepoStructure(repoPath) {
    console.log('📁 Scanning repository structure...\n');
    
    const allFiles = await this.scanDirectory(repoPath);
    const relevantFiles = allFiles.filter(file => 
      this.hasValidExtension(file.path) && !this.shouldIgnore(file.relativePath)
    );

    // Group by extension
    const filesByExtension = {};
    relevantFiles.forEach(file => {
      const ext = path.extname(file.name);
      if (!filesByExtension[ext]) {
        filesByExtension[ext] = [];
      }
      filesByExtension[ext].push(file.relativePath);
    });

    return {
      totalFiles: relevantFiles.length,
      filesByExtension,
      files: relevantFiles.slice(0, this.maxFiles), // Limit for initial analysis
    };
  }

  async readFileContent(repoPath, relativePath) {
    try {
      const fullPath = path.join(repoPath, relativePath);
      const stats = await fs.stat(fullPath);
      
      if (stats.size > this.maxFileSize) {
        return `[File too large: ${(stats.size / 1024).toFixed(2)}KB - showing first 50 lines]\n` +
          (await fs.readFile(fullPath, 'utf-8')).split('\n').slice(0, 50).join('\n');
      }
      
      return await fs.readFile(fullPath, 'utf-8');
    } catch (error) {
      return `Error reading file: ${error.message}`;
    }
  }

  async executeTool(toolName, toolInput, repoPath) {
    console.log(`\n🔧 Executing tool: ${toolName}`);
    console.log('📥 Input:', JSON.stringify(toolInput, null, 2));

    try {
      if (toolName === 'read_file') {
        const content = await this.readFileContent(repoPath, toolInput.file_path);
        return { file_path: toolInput.file_path, content };
      }
      
      if (toolName === 'list_directory') {
        const dirPath = path.join(repoPath, toolInput.dir_path || '');
        const entries = await fs.readdir(dirPath, { withFileTypes: true });
        const items = entries
          .filter(e => !this.shouldIgnore(e.name))
          .map(e => ({
            name: e.name,
            type: e.isDirectory() ? 'directory' : 'file',
          }));
        return { directory: toolInput.dir_path || '.', items };
      }
      
      if (toolName === 'search_code') {
        const allFiles = await this.scanDirectory(repoPath);
        const matches = [];
        
        for (const file of allFiles.slice(0, 50)) { // Limit search
          if (!this.hasValidExtension(file.path) || this.shouldIgnore(file.relativePath)) {
            continue;
          }
          
          try {
            const content = await fs.readFile(file.path, 'utf-8');
            const lines = content.split('\n');
            lines.forEach((line, idx) => {
              if (line.toLowerCase().includes(toolInput.pattern.toLowerCase())) {
                matches.push({
                  file: file.relativePath,
                  line: idx + 1,
                  content: line.trim(),
                });
              }
            });
          } catch (error) {
            // Skip files that can't be read
          }
        }
        
        return { pattern: toolInput.pattern, matches: matches.slice(0, 20) };
      }
      
      if (toolName === 'get_file_stats') {
        const structure = await this.getRepoStructure(repoPath);
        return {
          total_files: structure.totalFiles,
          files_by_type: structure.filesByExtension,
        };
      }
      
      return { error: 'Unknown tool' };
    } catch (error) {
      return { error: error.message };
    }
  }

  async analyzeRepository(repoPath, query = null) {
    console.log(`\n🔍 Analyzing repository: ${repoPath}\n`);
    
    // Get initial repo structure
    const structure = await this.getRepoStructure(repoPath);
    
    console.log(`📊 Found ${structure.totalFiles} relevant files`);
    console.log(`📝 File types:`, Object.keys(structure.filesByExtension).join(', '));
    console.log('');

    // Sample some files for context
    const sampleFiles = [];
    for (const file of structure.files.slice(0, 5)) {
      const content = await this.readFileContent(repoPath, file.relativePath);
      sampleFiles.push({
        path: file.relativePath,
        content: content.split('\n').slice(0, 100).join('\n'), // First 100 lines
      });
    }

    // Create initial analysis prompt
    const initialPrompt = query || `Analyze this codebase and provide:

1. **Overview**: What does this project do? What's its purpose?
2. **Architecture**: Overall structure and organization
3. **Code Quality**: Strengths and areas for improvement
4. **Security Concerns**: Potential vulnerabilities or security issues
5. **Best Practices**: What's done well and what could be better
6. **Recommendations**: Specific actionable improvements

Use the available tools to explore the codebase as needed.`;

    const repoContext = `Repository Structure:
- Total files: ${structure.totalFiles}
- File types: ${JSON.stringify(structure.filesByExtension, null, 2)}

Sample files in the repository:
${sampleFiles.map(f => `\n### ${f.path}\n\`\`\`\n${f.content.slice(0, 500)}...\n\`\`\``).join('\n')}`;

    // Start agent loop with tool use
    this.conversationHistory = [
      {
        role: 'user',
        content: `${repoContext}\n\n${initialPrompt}`,
      },
    ];

    let iterations = 0;
    const maxIterations = 10; // Prevent infinite loops

    while (iterations < maxIterations) {
      iterations++;
      console.log(`\n🔄 Agent iteration ${iterations}/${maxIterations}...`);

      const response = await client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4096,
        system: `You are an expert code analyst and software architect. You have tools to explore codebases:
- read_file: Read any file to understand its implementation
- list_directory: See what files/folders exist in a directory
- search_code: Find specific patterns or keywords across files
- get_file_stats: Get statistics about the repository

Use these tools strategically to thoroughly analyze the codebase before providing your assessment. Be specific and reference actual code when making observations.`,
        tools: this.tools,
        messages: this.conversationHistory,
      });

      console.log(`📊 Stop reason: ${response.stop_reason}`);

      if (response.stop_reason === 'tool_use') {
        // Add Claude's response to history
        this.conversationHistory.push({
          role: 'assistant',
          content: response.content,
        });

        // Execute requested tools
        const toolResults = [];
        for (const block of response.content) {
          if (block.type === 'tool_use') {
            const result = await this.executeTool(block.name, block.input, repoPath);
            console.log(`📤 Result: ${JSON.stringify(result, null, 2).slice(0, 200)}...`);
            
            toolResults.push({
              type: 'tool_result',
              tool_use_id: block.id,
              content: JSON.stringify(result),
            });
          }
        }

        // Send tool results back
        this.conversationHistory.push({
          role: 'user',
          content: toolResults,
        });

      } else if (response.stop_reason === 'end_turn') {
        // Claude has finished analysis
        console.log('\n' + '='.repeat(80));
        console.log('📋 REPOSITORY ANALYSIS REPORT');
        console.log('='.repeat(80) + '\n');
        
        for (const block of response.content) {
          if (block.type === 'text') {
            console.log(block.text);
          }
        }
        
        console.log('\n' + '='.repeat(80));
        return response.content.find(b => b.type === 'text')?.text;
      } else {
        // Unexpected stop
        console.log('\n🤖 Response:', response.content[0]?.text);
        break;
      }
    }

    if (iterations >= maxIterations) {
      console.log('\n⚠️  Reached maximum iterations. Analysis may be incomplete.');
    }
  }

  async interactiveMode(repoPath) {
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    console.log('\n🤖 Interactive Repository Analysis Mode');
    console.log('Ask me anything about the repository!');
    console.log('Commands: /exit, /clear, /files\n');

    const question = (prompt) => new Promise(resolve => rl.question(prompt, resolve));

    // Do initial analysis
    await this.analyzeRepository(repoPath);

    while (true) {
      const input = await question('\n💬 You: ');
      
      if (input.trim() === '/exit') {
        console.log('👋 Goodbye!');
        rl.close();
        break;
      }
      
      if (input.trim() === '/clear') {
        this.conversationHistory = [];
        console.log('✅ Conversation history cleared');
        continue;
      }
      
      if (input.trim() === '/files') {
        const structure = await this.getRepoStructure(repoPath);
        console.log('\n📁 Repository Files:');
        structure.files.slice(0, 20).forEach(f => console.log(`  - ${f.relativePath}`));
        continue;
      }

      if (!input.trim()) continue;

      // Continue conversation with the new query
      await this.analyzeRepository(repoPath, input);
    }
  }
}

// CLI Interface
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('🤖 Repository Analyzer Agent\n');
    console.log('Usage:');
    console.log('  Analyze a repo:     node repo-analyzer-agent.js <repo-path>');
    console.log('  Interactive mode:   node repo-analyzer-agent.js <repo-path> --interactive');
    console.log('  Custom query:       node repo-analyzer-agent.js <repo-path> --query "your question"');
    console.log('\nExamples:');
    console.log('  node repo-analyzer-agent.js /path/to/my-project');
    console.log('  node repo-analyzer-agent.js . --interactive');
    console.log('  node repo-analyzer-agent.js ../my-app --query "Find security vulnerabilities"');
    return;
  }

  const repoPath = path.resolve(args[0]);
  
  try {
    await fs.access(repoPath);
  } catch {
    console.error(`❌ Error: Repository path does not exist: ${repoPath}`);
    process.exit(1);
  }

  const agent = new RepoAnalyzerAgent();

  try {
    if (args.includes('--interactive')) {
      await agent.interactiveMode(repoPath);
    } else {
      const queryIndex = args.indexOf('--query');
      const query = queryIndex !== -1 ? args.slice(queryIndex + 1).join(' ') : null;
      await agent.analyzeRepository(repoPath, query);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { RepoAnalyzerAgent };

