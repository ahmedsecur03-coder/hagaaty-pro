
'use server';
/**
 * @fileOverview An AI flow for diagnosing user-reported issues from an image and text.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const DiagnoseIssueInputSchema = z.object({
  description: z.string().describe('The user\'s description of the problem.'),
  photoDataUri: z
    .string()
    .describe(
      "A screenshot of the issue, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'"
    ),
});
export type DiagnoseIssueInput = z.infer<typeof DiagnoseIssueInputSchema>;

export const DiagnoseIssueOutputSchema = z.object({
  issue: z.string().describe('A brief, one-sentence summary of the likely technical issue.'),
  suggestion: z.string().describe('A simple, actionable suggestion for the user to try, or an explanation of what the support team will do.'),
});
export type DiagnoseIssueOutput = z.infer<typeof DiagnoseIssueOutputSchema>;


const diagnosePrompt = ai.definePrompt({
    name: 'diagnoseIssuePrompt',
    input: { schema: DiagnoseIssueInputSchema },
    output: { schema: DiagnoseIssueOutputSchema },
    prompt: `
        You are an expert technical support agent for a platform called "Hajaty".
        A user has submitted an issue with a description and a photo.

        1.  **Analyze the user's description and the provided photo.**
        2.  Based on the user's input, determine the most likely technical issue.
        3.  Formulate a brief, one-sentence summary of the issue in Arabic.
        4.  Provide a simple, actionable suggestion in Arabic for the user to try, or explain what the support team will do next. Your tone should be helpful and reassuring.

        **User Description:** {{{description}}}
        **Photo:** {{media url=photoDataUri}}
    `,
});


export async function diagnoseIssue(input: DiagnoseIssueInput): Promise<DiagnoseIssueOutput> {
  // If AI is not configured, return a default response.
  if (!process.env.GEMINI_API_KEY) {
      console.warn('AI is not configured. Returning default diagnosis.');
      return {
          issue: 'فشل التشخيص التلقائي',
          suggestion: 'لم يتمكن المساعد الذكي من تحليل المشكلة. لا تقلق، سيقوم أحد أعضاء فريق الدعم بمراجعة تذكرتك والرد عليك في أقرب وقت ممكن.'
      };
  }
  return diagnoseIssueFlow(input);
}

const diagnoseIssueFlow = ai.defineFlow(
  {
    name: 'diagnoseIssueFlow',
    inputSchema: DiagnoseIssueInputSchema,
    outputSchema: DiagnoseIssueOutputSchema,
  },
  async (input) => {
    const { output } = await diagnosePrompt(input);
    return output!;
  }
);
    
