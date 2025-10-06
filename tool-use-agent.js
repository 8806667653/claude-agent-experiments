// Advanced example - Agent with tool use (function calling)
require('dotenv').config();
const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Define tools that the agent can use
const tools = [
  {
    name: 'get_weather',
    description: 'Get the current weather in a given location',
    input_schema: {
      type: 'object',
      properties: {
        location: {
          type: 'string',
          description: 'The city and state, e.g. San Francisco, CA',
        },
        unit: {
          type: 'string',
          enum: ['celsius', 'fahrenheit'],
          description: 'The unit of temperature',
        },
      },
      required: ['location'],
    },
  },
  {
    name: 'calculate',
    description: 'Perform a mathematical calculation',
    input_schema: {
      type: 'object',
      properties: {
        expression: {
          type: 'string',
          description: 'The mathematical expression to evaluate, e.g. "2 + 2" or "15 * 7"',
        },
      },
      required: ['expression'],
    },
  },
];

// Mock tool implementations
function executeTool(toolName, toolInput) {
  console.log(`\n🔧 Executing tool: ${toolName}`);
  console.log('📥 Input:', JSON.stringify(toolInput, null, 2));
  
  if (toolName === 'get_weather') {
    // Mock weather data
    return {
      location: toolInput.location,
      temperature: 72,
      unit: toolInput.unit || 'fahrenheit',
      conditions: 'Sunny',
    };
  } else if (toolName === 'calculate') {
    try {
      // WARNING: eval is dangerous - this is just for demo. Use math-expression-evaluator in production
      const result = eval(toolInput.expression);
      return { expression: toolInput.expression, result };
    } catch (e) {
      return { error: 'Invalid expression' };
    }
  }
  return { error: 'Unknown tool' };
}

async function agentWithTools() {
  console.log('🤖 Starting agent with tool use...\n');
  
  const userMessage = 'What\'s the weather in San Francisco and what is 15 multiplied by 23?';
  console.log('👤 User:', userMessage);
  
  let messages = [{ role: 'user', content: userMessage }];
  
  // Agent loop - continue until Claude doesn't need more tools
  while (true) {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      tools: tools,
      messages: messages,
    });
    
    console.log('\n📊 Stop reason:', response.stop_reason);
    
    // Check if Claude wants to use tools
    if (response.stop_reason === 'tool_use') {
      // Add Claude's response to message history
      messages.push({
        role: 'assistant',
        content: response.content,
      });
      
      // Execute each tool Claude wants to use
      const toolResults = [];
      for (const block of response.content) {
        if (block.type === 'tool_use') {
          const result = executeTool(block.name, block.input);
          console.log('📤 Result:', JSON.stringify(result, null, 2));
          
          toolResults.push({
            type: 'tool_result',
            tool_use_id: block.id,
            content: JSON.stringify(result),
          });
        }
      }
      
      // Send tool results back to Claude
      messages.push({
        role: 'user',
        content: toolResults,
      });
      
    } else if (response.stop_reason === 'end_turn') {
      // Claude has finished - extract final response
      console.log('\n🤖 Claude (final response):');
      for (const block of response.content) {
        if (block.type === 'text') {
          console.log(block.text);
        }
      }
      break;
    } else {
      console.log('\n🤖 Claude:', response.content[0].text);
      break;
    }
  }
}

agentWithTools().catch(console.error);

