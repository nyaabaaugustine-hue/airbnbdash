'use server';
/**
 * @fileOverview An AI agent that suggests an expense category based on a transaction description.
 *
 * - suggestExpenseCategory - A function that suggests an expense category.
 * - SuggestExpenseCategoryInput - The input type for the suggestExpenseCategory function.
 * - SuggestExpenseCategoryOutput - The return type for the suggestExpenseCategory function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ExpenseCategorySchema = z.enum([
  'Cleaning cost',
  'Repairs & maintenance',
  'Utilities',
  'Supplies',
  'Airbnb service fees',
  'Other',
]);

const SuggestExpenseCategoryInputSchema = z.object({
  transactionDescription: z.string().describe('The description of the expense transaction.'),
  existingCategories: z.array(z.string()).describe('A list of existing expense categories to choose from.').optional(),
});
export type SuggestExpenseCategoryInput = z.infer<typeof SuggestExpenseCategoryInputSchema>;

const SuggestExpenseCategoryOutputSchema = z.object({
  category: ExpenseCategorySchema.describe('The most relevant expense category for the transaction.'),
});
export type SuggestExpenseCategoryOutput = z.infer<typeof SuggestExpenseCategoryOutputSchema>;

export async function suggestExpenseCategory(input: SuggestExpenseCategoryInput): Promise<SuggestExpenseCategoryOutput> {
  return suggestExpenseCategoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestExpenseCategoryPrompt',
  input: { schema: SuggestExpenseCategoryInputSchema },
  output: { schema: SuggestExpenseCategoryOutputSchema },
  prompt: `You are an AI assistant specialized in categorizing Airbnb expenses.

Based on the following transaction description, suggest the most relevant expense category from the provided list.

Existing Categories: {{#if existingCategories}}{{#each existingCategories}} - {{{this}}}{{/each}}{{else}}Cleaning cost, Repairs & maintenance, Utilities, Supplies, Airbnb service fees, Other{{/if}}

Transaction Description: {{{transactionDescription}}}

Your response should only contain the suggested category.`,
});

const suggestExpenseCategoryFlow = ai.defineFlow(
  {
    name: 'suggestExpenseCategoryFlow',
    inputSchema: SuggestExpenseCategoryInputSchema,
    outputSchema: SuggestExpenseCategoryOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
