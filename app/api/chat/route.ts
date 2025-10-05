import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const messageSchema = z.object({
  message: z.string()
    .min(1, "Message cannot be empty")
    .max(500, "Message is too long (max 500 characters)")
    .trim()
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    const validation = messageSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { message } = validation.data;

    const botResponse = "This is a test response from the API endpoint!";

    return NextResponse.json({ 
      message: botResponse 
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Something went wrong' },
      { status: 500 }
    );
  }
}

