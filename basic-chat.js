// Basic Claude API example - Simple chat
require('dotenv').config();
const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

async function basicChat() {
  console.log('🤖 Starting basic chat with Claude...\n');
  
  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: 'Explain what an AI agent is in 2-3 sentences.'
      }
    ],
  });

  console.log('Claude:', message.content[0].text);
}

basicChat().catch(console.error);

