'use server';
/**
 * @fileOverview A simple flow to generate a welcome message.
 *
 * - generateGreeting - A function that generates a personalized greeting.
 * - GreetingInput - The input type for the generateGreeting function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const GreetingInputSchema = z.object({
  name: z.string().describe('The name of the user to greet.'),
});
export type GreetingInput = z.infer<typeof GreetingInputSchema>;

const greetingPrompt = ai.definePrompt({
  name: 'greetingPrompt',
  input: { schema: GreetingInputSchema },
  output: { format: 'text' },
  prompt: `You are a cheerful and motivational project management assistant. Write a short, personalized, and inspiring welcome message for {{name}} who has just logged into their dashboard. Keep it to one or two sentences. Be creative and encouraging!`,
});

const greetingFlow = ai.defineFlow(
  {
    name: 'greetingFlow',
    inputSchema: GreetingInputSchema,
    outputSchema: z.string(),
  },
  async (input) => {
    const {output} = await greetingPrompt(input);
    return output!;
  }
);

export async function generateGreeting(input: GreetingInput): Promise<string> {
  return greetingFlow(input);
}
