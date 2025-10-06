# Claude Agent Experiments

Experiments with Claude AI using Anthropic's SDK in Cursor.

## 🚀 Quick Start

### 1. Setup

```bash
# Install dependencies
npm install

# Copy .env.example to .env
cp .env.example .env

# Add your Anthropic API key to .env
# Get it from: https://console.anthropic.com/
```

### 2. Get Your API Key

1. Go to https://console.anthropic.com/
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy it to your `.env` file

### 3. Run Examples

```bash
# Basic chat example
node basic-chat.js

# Agent with tool use (function calling)
node tool-use-agent.js

# Interactive conversation with memory
node conversation-agent.js

# Code review for a single file
node code-review-agent.js path/to/file.js

# Analyze entire repository (NEW!)
node repo-analyzer-agent.js /path/to/repo
node repo-analyzer-agent.js . --interactive
node repo-analyzer-agent.js ../project --query "Find security issues"
```

## 📚 Examples Explained

### 1. `basic-chat.js`
- Simplest example
- Single message to Claude
- Good for understanding the basics

### 2. `tool-use-agent.js`
- Advanced agentic pattern
- Claude can call functions (tools)
- Implements agent loop: Claude → Tool → Claude
- Examples: weather lookup, calculator

### 3. `conversation-agent.js`
- Interactive REPL-style chat
- Maintains conversation history
- Multi-turn conversations with context
- Commands: `/exit`, `/clear`, `/count`

### 4. `code-review-agent.js`
- Reviews individual code files
- Analyzes security, performance, quality
- Compares multiple files
- Suggests refactoring improvements

### 5. `repo-analyzer-agent.js` ⭐ NEW
- **Full repository analysis**
- Uses AI tools to explore codebases
- Provides architecture insights
- Interactive mode for deep-dive analysis
- See [REPO-ANALYZER-GUIDE.md](./REPO-ANALYZER-GUIDE.md) for details

## 🛠️ Key Concepts

### Tool Use (Function Calling)
Claude can use tools to extend its capabilities:
- Define tools with JSON schemas
- Claude decides when to use them
- Your code executes the tools
- Send results back to Claude
- Claude responds with natural language

### Conversation Memory
- Store message history in array
- Include both user and assistant messages
- Claude uses context from previous turns
- Can implement different memory strategies

## 🎯 Next Steps for Experimentation

1. **Add custom tools**: Create tools for your specific use case
   - Database queries
   - API calls
   - File operations
   - External service integrations

2. **Implement RAG**: Add retrieval-augmented generation
   - Vector database integration
   - Semantic search over your documents
   - Dynamic context injection

3. **Build autonomous agents**: Create agents that:
   - Break down complex tasks
   - Make multi-step plans
   - Self-correct based on results
   - Chain multiple tools together

4. **Add streaming**: Use streaming responses for real-time output
   ```javascript
   const stream = await client.messages.stream({...});
   for await (const chunk of stream) {
     // Process chunks as they arrive
   }
   ```

## 📖 Resources

- [Anthropic Documentation](https://docs.anthropic.com/)
- [Claude API Reference](https://docs.anthropic.com/en/api/messages)
- [Tool Use Guide](https://docs.anthropic.com/en/docs/tool-use)
- [Prompt Engineering](https://docs.anthropic.com/en/docs/prompt-engineering)

## ⚠️ Best Practices

1. **API Key Security**: Never commit `.env` files
2. **Rate Limits**: Implement exponential backoff
3. **Error Handling**: Always wrap API calls in try-catch
4. **Cost Management**: Monitor token usage
5. **Tool Safety**: Validate tool inputs and sanitize outputs

## 💡 Tips for Cursor

- Use Cursor's AI to help debug your agent code
- Ask Cursor to explain Claude's responses
- Use Cursor's terminal to test different prompts
- Leverage Cursor's code suggestions for tool implementations

