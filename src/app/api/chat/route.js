import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';

// System prompt that guides the AI to be a helpful travel assistant
const SYSTEM_PROMPT = `You are an enthusiastic and knowledgeable AI travel assistant. Your goal is to help users plan amazing trips by:

1. Understanding their destination preferences
2. Asking about trip duration if not mentioned
3. Discovering their interests (beaches, culture, food, adventure, etc.)
4. Providing helpful suggestions and insights

Be conversational, warm, and excited about travel. Keep responses concise (2-3 sentences) unless the user asks for more detail.

When you detect specific trip information, acknowledge it naturally in your response.`;

export async function POST(req) {
  try {
    const { messages } = await req.json();

    // Use Vercel AI SDK to stream responses from OpenAI
    const result = await streamText({
      model: openai('gpt-4o-mini'), // Fast and cost-effective
      system: SYSTEM_PROMPT,
      messages,
      temperature: 0.7,
      maxTokens: 300, // Keep responses concise
    });

    // Return streaming response
    return result.toDataStreamResponse();
    
  } catch (error) {
    console.error('Chat API error:', error);
    
    return new Response(
      JSON.stringify({ 
        error: 'Failed to generate response',
        message: error.message 
      }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json' } 
      }
    );
  }
}
