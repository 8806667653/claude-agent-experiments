# 🚀 Quick Start Guide: Claude Agent SDK in Cursor

## ✅ What I've Set Up For You

I've created a complete Claude agent experimentation workspace with:

- **4 Working Examples**: From basic to advanced agent patterns
- **Anthropic SDK**: Pre-installed and configured
- **NPM Scripts**: Easy commands to run each example
- **Documentation**: Comprehensive README with next steps

## 📦 Project Structure

```
claude-agent-experiments/
├── basic-chat.js           # Simple chat with Claude
├── tool-use-agent.js       # Agent with function calling
├── conversation-agent.js   # Interactive chat with memory
├── code-review-agent.js    # Code analysis agent
├── package.json           # NPM scripts configured
├── README.md              # Full documentation
├── env.example            # Environment template
└── .gitignore            # Git ignore rules
```

## 🔑 Step 1: Get Your API Key

1. Visit: https://console.anthropic.com/
2. Sign up or log in
3. Go to **API Keys** section
4. Click **Create Key**
5. Copy your key

## ⚙️ Step 2: Configure Environment

```bash
# Create .env file
npm run setup

# Edit .env and add your API key
# Replace 'your_api_key_here' with your actual key
```

Or manually:
```bash
cp env.example .env
# Then edit .env with your API key
```

## 🎯 Step 3: Run Examples

### Example 1: Basic Chat
```bash
npm run basic
```
**What it does**: Simple single-turn conversation with Claude

### Example 2: Agent with Tools
```bash
npm run tools
```
**What it does**: Claude uses functions (weather, calculator) to answer questions

### Example 3: Interactive Chat
```bash
npm run chat
```
**What it does**: Multi-turn conversation with memory. Commands:
- `/exit` - quit
- `/clear` - reset conversation
- `/count` - show message count

### Example 4: Code Review Agent
```bash
# Review a file
npm run review basic-chat.js

# Compare two files
npm run review compare basic-chat.js tool-use-agent.js

# Get refactoring suggestions
npm run review refactor basic-chat.js
```
**What it does**: AI code review, comparison, and refactoring suggestions

## 💡 Using in Cursor

### Method 1: Use Cursor's AI to Learn From Examples
1. Open any example file in Cursor
2. Select code and ask Cursor: "Explain how this Claude agent works"
3. Ask: "How can I modify this to do X?"

### Method 2: Build Your Own Agent
1. Copy one of the examples as a starting point
2. Modify the system prompt for your use case
3. Add custom tools if needed
4. Use Cursor's AI to help debug

### Method 3: Use Code Review Agent on Your Project
```bash
# Review files from your other project
npm run review ../sonnet4.5/app.js
```

## 🎨 Customization Ideas

### Add Your Own Tool
Edit `tool-use-agent.js` and add to the `tools` array:

```javascript
{
  name: 'my_custom_tool',
  description: 'What your tool does',
  input_schema: {
    type: 'object',
    properties: {
      param1: { type: 'string', description: 'Description' }
    },
    required: ['param1']
  }
}
```

Then implement it in `executeTool()` function.

### Change Claude Model
In any file, change the model parameter:

```javascript
model: 'claude-sonnet-4-20250514',  // Most capable
// or
model: 'claude-3-5-sonnet-20241022', // Previous version
// or
model: 'claude-3-opus-20240229',    // Most intelligent (slower)
```

### Add Streaming
For real-time responses:

```javascript
const stream = await client.messages.stream({
  model: 'claude-sonnet-4-20250514',
  max_tokens: 1024,
  messages: messages,
});

for await (const event of stream) {
  if (event.type === 'content_block_delta' && 
      event.delta.type === 'text_delta') {
    process.stdout.write(event.delta.text);
  }
}
```

## 🔬 Advanced Experimentation Ideas

### 1. RAG (Retrieval-Augmented Generation)
- Add vector database (Pinecone, Weaviate)
- Load and embed your documents
- Add search tool for Claude to query your data

### 2. Multi-Agent System
- Create specialized agents (researcher, coder, reviewer)
- Have them collaborate on tasks
- Implement agent-to-agent communication

### 3. Autonomous Task Agent
- Accept high-level goals
- Break into subtasks
- Execute steps iteratively
- Self-correct based on results

### 4. Integration with External APIs
- Add tools for GitHub, Jira, Slack, etc.
- Let Claude interact with your services
- Build workflow automation

### 5. Memory and Context Management
- Implement long-term memory (database)
- Add semantic search over past conversations
- Create user profiles and preferences

## 🐛 Troubleshooting

### "API key not found"
- Make sure `.env` file exists
- Check API key is correct in `.env`
- Verify no extra quotes or spaces

### "Module not found"
```bash
npm install
```

### "Rate limit exceeded"
- You've hit API limits
- Wait a few minutes
- Consider implementing rate limiting in your code

### "Invalid model"
- Check model name is correct
- Visit https://docs.anthropic.com/en/docs/about-claude/models

## 📚 Resources

- **Anthropic Docs**: https://docs.anthropic.com/
- **API Reference**: https://docs.anthropic.com/en/api/messages
- **Tool Use Guide**: https://docs.anthropic.com/en/docs/tool-use
- **Prompt Engineering**: https://docs.anthropic.com/en/docs/prompt-engineering
- **SDK GitHub**: https://github.com/anthropics/anthropic-sdk-typescript

## 🎓 Learning Path

1. **Start Simple**: Run `basic-chat.js` and understand the basics
2. **Add Tools**: Explore `tool-use-agent.js` to see function calling
3. **Build Conversations**: Use `conversation-agent.js` for context
4. **Practical Use**: Try `code-review-agent.js` on real code
5. **Create Your Own**: Build something unique!

## ⚠️ Best Practices

1. **Security**: Never commit `.env` or expose API keys
2. **Cost Control**: Monitor token usage at console.anthropic.com
3. **Error Handling**: Always wrap API calls in try-catch
4. **Rate Limits**: Implement exponential backoff for retries
5. **Testing**: Start with small examples before scaling up

## 🚀 Next Steps

Pick one:
- [ ] Run all 4 examples to understand patterns
- [ ] Build a custom tool for your specific use case
- [ ] Create an agent for your daily workflow
- [ ] Integrate with your existing project
- [ ] Experiment with prompt engineering

Happy experimenting! 🎉

---

**Questions?** Ask Cursor's AI:
- "How can I make Claude remember user preferences?"
- "Show me how to add a new tool for X"
- "How do I implement streaming responses?"

