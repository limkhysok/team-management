/**
 * @fileOverview A flow to generate a personalized welcome message.
 *
 * - generateWelcomeMessage - A function that generates a welcome message for a user.
 * - WelcomeMessageInput - The input type for the generateWelcomeMessage function.
 * - WelcomeMessageOutput - The return type for the generateWelcomeMessage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

export const WelcomeMessageInputSchema = z.object({
  name: z.string().describe('The name of the user to welcome.'),
});
export type WelcomeMessageInput = z.infer<typeof WelcomeMessageInputSchema>;

export const WelcomeMessageOutputSchema = z.object({
  message: z.string().describe('The generated welcome message.'),
});
export type WelcomeMessageOutput = z.infer<typeof WelcomeMessageOutputSchema>;

export async function generateWelcomeMessage(input: WelcomeMessageInput): Promise<WelcomeMessageOutput> {
  return welcomeMessageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'welcomeMessagePrompt',
  input: {schema: WelcomeMessageInputSchema},
  output: {schema: WelcomeMessageOutputSchema},
  prompt: `You are a cheerful and witty AI assistant.
Your task is to generate a short, creative, and personalized welcome message for a user named {{{name}}}.
Make the message feel warm and engaging. Avoid generic greetings.
Example for "Alex": "Alex, welcome back! The digital universe is a little brighter with you in it."
`,
});

const welcomeMessageFlow = ai.defineFlow(
  {
    name: 'welcomeMessageFlow',
    inputSchema: WelcomeMessageInputSchema,
    outputSchema: WelcomeMessageOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
