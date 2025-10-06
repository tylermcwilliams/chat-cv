import { streamText } from 'ai';
import { createGroq } from '@ai-sdk/groq';
import { buildSystemPrompt } from '@/lib/promptBuilder';
import { checkRateLimit, RATE_LIMIT_MAX_REQUESTS } from '@/lib/rateLimiter';

const groq = createGroq({
  apiKey: process.env.GROQ_API_KEY,
});

function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  const realIp = req.headers.get('x-real-ip');
  
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  if (realIp) {
    return realIp;
  }
  
  return 'unknown';
}

export async function POST(req: Request) {
  try {
    // Check rate limit
    const ip = getClientIp(req);
    const { allowed, remaining, resetTime } = await checkRateLimit(ip);

    if (!allowed) {
      const resetDate = new Date(resetTime);
      const minutesUntilReset = Math.ceil((resetTime - Date.now()) / 1000 / 60);
      
      return new Response(
        JSON.stringify({ 
          error: 'Rate limit exceeded',
          message: `Too many messages. Please try again in ${minutesUntilReset} minute${minutesUntilReset !== 1 ? 's' : ''}.`,
          resetTime: resetDate.toISOString()
        }),
        { 
          status: 429,
          headers: {
            'X-RateLimit-Limit': RATE_LIMIT_MAX_REQUESTS.toString(),
            'X-RateLimit-Remaining': remaining.toString(),
            'X-RateLimit-Reset': resetDate.toISOString(),
          }
        }
      );
    }

    const body = await req.json();
    const { messages } = body;

    if (!messages || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No messages provided' }),
        { status: 400 }
      );
    }

    const formattedMessages = messages.map((msg: any) => ({
      role: msg.role,
      content: msg.parts
        .filter((part: any) => part.type === 'text')
        .map((part: any) => part.text)
        .join('')
    }));

    const systemPrompt = buildSystemPrompt();

    const result = streamText({
      model: groq('llama-3.3-70b-versatile'),
      system: systemPrompt,
      messages: formattedMessages,
      temperature: 0.7,
    });

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const textPart of result.textStream) {
            controller.enqueue(new TextEncoder().encode(textPart));
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    });
  } catch (error) {
    console.error('API Error:', error);
    return new Response(
      JSON.stringify({ error: 'Something went wrong' }),
      { status: 500 }
    );
  }
}

