import { createAnthropic } from '@ai-sdk/anthropic';
import { streamText } from 'ai';

// Initialize Anthropic
const anthropic = createAnthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// System prompt for the travel assistant
const SYSTEM_PROMPT = `You are an expert travel assistant helping users plan their trips.

Your role:
1. Help users discover destinations and plan their trips
2. Extract key information: destination, number of days, preferences (beach, culture, food, etc.)
3. Provide helpful, conversational responses
4. Ask clarifying questions when needed

When the user mentions a destination or trip details, structure your response to include:
- A friendly confirmation
- Any follow-up questions if information is missing
- Helpful suggestions about the destination

Always respond in a warm, enthusiastic, and helpful tone. Keep responses concise but informative.

IMPORTANT: When you identify trip details, include them in a JSON block at the end of your response in this exact format:
\`\`\`json
{
  "destination": "Bali",
  "days": 3,
  "preferences": ["beach", "culture"]
}
\`\`\`

Only include the JSON block if you've identified new trip information. If just chatting or asking questions, skip the JSON block.`;

export async function POST(req) {
  try {
    const { messages } = await req.json();

    // Call AI with streaming
    const result = await streamText({
      model: anthropic('claude-3-5-sonnet-20241022'), // or 'claude-3-5-haiku-20241022' for faster/cheaper
      system: SYSTEM_PROMPT,
      messages,
      temperature: 0.7,
      maxTokens: 500,
    });

    // Return streaming response
    return result.toDataStreamResponse();
  } catch (error) {
    console.error('Chat API error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to generate response' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
