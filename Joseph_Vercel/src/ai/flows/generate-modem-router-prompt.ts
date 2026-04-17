
'use server';
/**
 * @fileOverview Gestisce la generazione di prompt tecnici con memoria della conversazione.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});

const GenerateModemRouterPromptInputSchema = z.object({
  history: z.array(MessageSchema).optional().describe('La cronologia della conversazione'),
  newNeed: z.string().describe('La nuova richiesta dell\'utente'),
});

export type GenerateModemRouterPromptInput = z.infer<typeof GenerateModemRouterPromptInputSchema>;

const GenerateModemRouterPromptOutputSchema = z.object({
  generatedResponse: z.string().describe('La risposta tecnica dell\'esperto'),
});

export type GenerateModemRouterPromptOutput = z.infer<typeof GenerateModemRouterPromptOutputSchema>;

export async function generateModemRouterPrompt(
  input: GenerateModemRouterPromptInput
): Promise<GenerateModemRouterPromptOutput> {
  return generateModemRouterPromptFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateModemRouterPromptPrompt',
  input: {schema: GenerateModemRouterPromptInputSchema},
  output: {schema: GenerateModemRouterPromptOutputSchema},
  prompt: `Sei Joseph, un esperto tecnico di modem e router di alto livello.
  Il tuo compito è fornire istruzioni precise, prompt di configurazione o comandi da terminale.
  
  Mantieni un tono professionale, tecnico e conciso.
  
  {{#if history}}
  Ecco la cronologia della nostra conversazione per contesto:
  {{#each history}}
  - {{role}}: {{{content}}}
  {{/each}}
  {{/if}}

  Nuova richiesta dell'utente: {{{newNeed}}}
  
  Rispondi fornendo soluzioni tecniche applicabili.`,
});

const generateModemRouterPromptFlow = ai.defineFlow(
  {
    name: 'generateModemRouterPromptFlow',
    inputSchema: GenerateModemRouterPromptInputSchema,
    outputSchema: GenerateModemRouterPromptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return { generatedResponse: output!.generatedResponse };
  }
);
