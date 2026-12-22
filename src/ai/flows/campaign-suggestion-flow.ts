'use server';

/**
 * @fileoverview AI flow for generating strategic campaign suggestions.
 * It takes a user's raw idea and the available services to propose a full campaign strategy.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { Service } from '@/lib/types';

// Define the input schema for the flow
export const CampaignSuggestionInputSchema = z.object({
  idea: z.string().describe("The user's raw idea for their advertising campaign."),
  services: z.array(z.object({
      id: z.string(),
      platform: z.string(),
      category: z.string(),
  })).describe("A list of available SMM services to understand the platform's capabilities.")
});
export type CampaignSuggestionInput = z.infer<typeof CampaignSuggestionInputSchema>;

// Define the output schema that the AI must produce
export const CampaignSuggestionOutputSchema = z.object({
  name: z.string().describe("A creative and catchy name for the campaign."),
  platform: z.enum(['Google', 'Facebook', 'TikTok', 'Snapchat']).describe("The single best platform for this campaign."),
  goal: z.enum(['زيارات للموقع', 'مشاهدات فيديو', 'تفاعل مع المنشور', 'زيادة الوعي', 'تحويلات']).describe("The most effective goal for the campaign based on the user's idea."),
  targetAudience: z.string().describe("A detailed description of the target audience, including demographics, interests, and potential keywords."),
  reasoning: z.string().describe("A brief explanation in Arabic of why these specific platform and goal were chosen."),
});
export type CampaignSuggestionOutput = z.infer<typeof CampaignSuggestionOutputSchema>;


// This is the main function the client-side code will call.
export async function generateCampaignSuggestion(input: CampaignSuggestionInput): Promise<CampaignSuggestionOutput> {
  // Check if AI is configured, if not, return a sensible default to prevent crashes.
  if (!process.env.GEMINI_API_KEY) {
    console.warn("AI is not configured. Returning default campaign suggestion.");
    return {
        name: `حملة ${input.idea.substring(0, 20)}`,
        platform: 'Facebook',
        goal: 'زيادة الوعي',
        targetAudience: `جمهور عام مهتم بـ: ${input.idea}`,
        reasoning: "تم اختيار هذه الإعدادات الافتراضية لأن خدمات الذكاء الاصطناعي غير مكونة. يرجى إعداد مفتاح API الخاص بـ Gemini."
    };
  }
  return generateCampaignSuggestionFlow(input);
}


// Define the prompt for the AI model
const suggestionPrompt = ai.definePrompt({
  name: 'campaignSuggestionPrompt',
  input: { schema: CampaignSuggestionInputSchema },
  output: { schema: CampaignSuggestionOutputSchema },
  prompt: `
    You are an expert digital marketing strategist. Your task is to take a user's raw idea and transform it into a concrete, strategic campaign plan.

    Analyze the user's idea: {{{idea}}}

    Consider the available service platforms and categories to understand the system's capabilities:
    {{#each services}}- {{platform}}: {{category}} (ID: {{id}}){{/each}}

    Based on this, devise a campaign suggestion with the following components:
    1.  **Campaign Name:** Generate a creative, catchy name in Arabic.
    2.  **Platform:** Choose the single BEST platform ('Google', 'Facebook', 'TikTok', 'Snapchat') that aligns with the user's idea and likely target audience.
    3.  **Goal:** Select the most effective campaign goal ('زيارات للموقع', 'مشاهدات فيديو', 'تفاعل مع المنشور', 'زيادة الوعي', 'تحويلات').
    4.  **Target Audience:** Write a detailed description of the ideal target audience in Arabic. Include demographics, interests, and potential keywords. This should be a ready-to-use description.
    5.  **Reasoning:** Briefly explain in one or two sentences in Arabic WHY you chose this specific platform and goal, linking it back to the user's idea.

    Your final output must be a JSON object conforming to the specified output schema.
  `,
});


// Define the main flow for generating the campaign suggestion
const generateCampaignSuggestionFlow = ai.defineFlow(
  {
    name: 'generateCampaignSuggestionFlow',
    inputSchema: CampaignSuggestionInputSchema,
    outputSchema: CampaignSuggestionOutputSchema,
  },
  async (input) => {
    const { output } = await suggestionPrompt(input);
    // The output is guaranteed by Genkit to conform to the schema or it will throw an error.
    return output!;
  }
);
