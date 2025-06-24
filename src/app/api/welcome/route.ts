import { generateWelcomeMessage, WelcomeMessageInputSchema } from '@/ai/flows/welcome-message-flow';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsedBody = WelcomeMessageInputSchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    const { name } = parsedBody.data;
    const result = await generateWelcomeMessage({ name });
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in welcome API:', error);
    return NextResponse.json({ error: 'Failed to generate welcome message' }, { status: 500 });
  }
}
