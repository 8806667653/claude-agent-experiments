// Multi-turn conversation agent with memory
require('dotenv').config();
const Anthropic = require('@anthropic-ai/sdk');
const readline = require('readline');

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

class ConversationAgent {
  constructor() {
    this.messages = [];
    this.systemPrompt = `You are a helpful AI assistant. You're friendly, concise, and love to help with coding questions. 
When discussing code, provide practical examples.`;
  }

  async chat(userMessage) {
    // Add user message to conversation history
    this.messages.push({
      role: 'user',
      content: userMessage,
    });

    // Get response from Claude
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      system: this.systemPrompt,
      messages: this.messages,
    });

    const assistantMessage = response.content[0].text;

    // Add Claude's response to conversation history
    this.messages.push({
      role: 'assistant',
      content: assistantMessage,
    });

    return assistantMessage;
  }

  getMessageCount() {
    return this.messages.length;
  }

  clearHistory() {
    this.messages = [];
  }
}

async function interactiveChat() {
  const agent = new ConversationAgent();
  
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log('🤖 Interactive Chat Agent');
  console.log('Commands: /clear (reset conversation), /exit (quit), /count (message count)\n');

  const prompt = () => {
    rl.question('You: ', async (input) => {
      const trimmed = input.trim();

      if (trimmed === '/exit') {
        console.log('Goodbye! 👋');
        rl.close();
        return;
      }

      if (trimmed === '/clear') {
        agent.clearHistory();
        console.log('🔄 Conversation history cleared.\n');
        prompt();
        return;
      }

      if (trimmed === '/count') {
        console.log(`📊 Messages in conversation: ${agent.getMessageCount()}\n`);
        prompt();
        return;
      }

      if (!trimmed) {
        prompt();
        return;
      }

      try {
        const response = await agent.chat(trimmed);
        console.log(`\nClaude: ${response}\n`);
      } catch (error) {
        console.error('Error:', error.message);
      }

      prompt();
    });
  };

  prompt();
}

interactiveChat();

