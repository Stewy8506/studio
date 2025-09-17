'use server';

/**
 * @fileOverview An AI agent that analyzes sensor data and suggests optimal threshold values for alerts.
 *
 * - suggestThresholds - A function that suggests threshold values based on sensor data.
 * - SuggestThresholdsInput - The input type for the suggestThresholds function.
 * - SuggestThresholdsOutput - The return type for the suggestThresholds function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestThresholdsInputSchema = z.object({
  sensorData: z
    .string()
    .describe(
      'A string containing recent sensor data, including timestamps and values.'
    ),
  sensorType: z.string().describe('The type of sensor providing the data.'),
  alertHistory: z
    .string()
    .optional()
    .describe('A string containing the recent history of alerts. Optional.'),
});
export type SuggestThresholdsInput = z.infer<typeof SuggestThresholdsInputSchema>;

const SuggestThresholdsOutputSchema = z.object({
  suggestedUpperThreshold: z
    .number()
    .describe('The suggested upper threshold value for alerts.'),
  suggestedLowerThreshold: z
    .number()
    .describe('The suggested lower threshold value for alerts.'),
  explanation: z
    .string()
    .describe(
      'An explanation of why these threshold values were suggested, referring to the data patterns.'
    ),
});
export type SuggestThresholdsOutput = z.infer<typeof SuggestThresholdsOutputSchema>;

export async function suggestThresholds(
  input: SuggestThresholdsInput
): Promise<SuggestThresholdsOutput> {
  return suggestThresholdsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestThresholdsPrompt',
  input: {schema: SuggestThresholdsInputSchema},
  output: {schema: SuggestThresholdsOutputSchema},
  prompt: `You are an expert AI assistant specializing in analyzing sensor data and suggesting optimal threshold values for alerts.

You are provided with the following information:

Sensor Type: {{{sensorType}}}
Sensor Data: {{{sensorData}}}
Alert History: {{#if alertHistory}}{{{alertHistory}}}{{else}}No alert history available.{{/if}}

Based on this data, suggest an upper and lower threshold value for alerts. Explain your reasoning, referring to any notable patterns in the data, and what the values you suggest would accomplish.

Consider the past alert history to avoid suggesting thresholds that would cause too many or too few alerts.

Output the suggested upper threshold, suggested lower threshold, and your explanation.`,
});

const suggestThresholdsFlow = ai.defineFlow(
  {
    name: 'suggestThresholdsFlow',
    inputSchema: SuggestThresholdsInputSchema,
    outputSchema: SuggestThresholdsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
