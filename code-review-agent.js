// Code Review Agent - Analyzes code files and provides feedback
require('dotenv').config();
const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs').promises;
const path = require('path');

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

class CodeReviewAgent {
  constructor() {
    this.systemPrompt = `You are an expert code reviewer. Analyze code for:
1. Security vulnerabilities
2. Performance issues
3. Code quality and best practices
4. Potential bugs
5. Suggestions for improvement

Provide specific, actionable feedback with line references when possible.`;
  }

  async reviewCode(code, filename = 'unknown') {
    const userMessage = `Please review this ${path.extname(filename)} file:

Filename: ${filename}

\`\`\`${path.extname(filename).slice(1) || 'code'}
${code}
\`\`\`

Provide a structured review covering security, performance, quality, and bugs.`;

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: this.systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    });

    return response.content[0].text;
  }

  async reviewFile(filePath) {
    try {
      const code = await fs.readFile(filePath, 'utf-8');
      const filename = path.basename(filePath);
      
      console.log(`\n📝 Reviewing: ${filename}`);
      console.log('=' .repeat(60));
      
      const review = await this.reviewCode(code, filename);
      
      console.log('\n' + review);
      console.log('\n' + '='.repeat(60));
      
      return review;
    } catch (error) {
      console.error(`Error reading file: ${error.message}`);
      throw error;
    }
  }

  async compareFiles(file1Path, file2Path) {
    try {
      const [code1, code2] = await Promise.all([
        fs.readFile(file1Path, 'utf-8'),
        fs.readFile(file2Path, 'utf-8'),
      ]);

      const userMessage = `Compare these two code files and identify:
1. Key differences
2. Which approach is better and why
3. Potential issues in either implementation
4. Recommendations for improvement

File 1: ${path.basename(file1Path)}
\`\`\`
${code1}
\`\`\`

File 2: ${path.basename(file2Path)}
\`\`\`
${code2}
\`\`\``;

      const response = await client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4096,
        system: this.systemPrompt,
        messages: [{ role: 'user', content: userMessage }],
      });

      console.log('\n📊 Comparison Analysis:');
      console.log('='.repeat(60));
      console.log(response.content[0].text);
      console.log('='.repeat(60));

      return response.content[0].text;
    } catch (error) {
      console.error(`Error: ${error.message}`);
      throw error;
    }
  }

  async suggestRefactoring(code, filename = 'code.js') {
    const userMessage = `Suggest refactoring improvements for this code:

\`\`\`${path.extname(filename).slice(1) || 'javascript'}
${code}
\`\`\`

Provide:
1. Specific refactoring suggestions
2. Example code for the improvements
3. Explanation of benefits`;

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: this.systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    });

    console.log('\n🔧 Refactoring Suggestions:');
    console.log('='.repeat(60));
    console.log(response.content[0].text);
    console.log('='.repeat(60));

    return response.content[0].text;
  }
}

// Example usage
async function main() {
  const agent = new CodeReviewAgent();
  
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('Usage:');
    console.log('  Review a file:    node code-review-agent.js <file-path>');
    console.log('  Compare files:    node code-review-agent.js compare <file1> <file2>');
    console.log('  Refactor help:    node code-review-agent.js refactor <file-path>');
    console.log('\nExamples:');
    console.log('  node code-review-agent.js basic-chat.js');
    console.log('  node code-review-agent.js compare tool-use-agent.js conversation-agent.js');
    console.log('  node code-review-agent.js refactor basic-chat.js');
    return;
  }

  try {
    if (args[0] === 'compare' && args.length === 3) {
      await agent.compareFiles(args[1], args[2]);
    } else if (args[0] === 'refactor' && args.length === 2) {
      const code = await fs.readFile(args[1], 'utf-8');
      await agent.suggestRefactoring(code, args[1]);
    } else {
      await agent.reviewFile(args[0]);
    }
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { CodeReviewAgent };

