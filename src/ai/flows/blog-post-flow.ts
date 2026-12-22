'use server';

/**
 * @fileoverview This file contains the AI flow for generating a blog post.
 * It exports the following:
 * - generateBlogPost: The main function to call to generate a blog post.
 * - BlogPostInputSchema: The Zod schema for the input.
 * - BlogPostOutputSchema: The Zod schema for the output.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const BlogPostInputSchema = z.object({
  topic: z.string().describe('The topic of the blog post to generate.'),
});
export type BlogPostInput = z.infer<typeof BlogPostInputSchema>;

export const BlogPostOutputSchema = z.object({
  title: z.string().describe('The generated title of the blog post.'),
  content: z
    .string()
    .describe('The generated content of the blog post in Markdown format.'),
});
export type BlogPostOutput = z.infer<typeof BlogPostOutputSchema>;

// This is the main function that the client-side code will call.
export async function generateBlogPost(
  input: BlogPostInput
): Promise<BlogPostOutput> {
  return generateBlogPostFlow(input);
}

// Define the prompt for the AI model.
const blogPostPrompt = ai.definePrompt({
  name: 'blogPostPrompt',
  input: { schema: BlogPostInputSchema },
  output: { schema: BlogPostOutputSchema },
  prompt: `
    أنت كاتب محتوى خبير متخصص في التسويق الرقمي وخدمات SMM.
    مهمتك هي كتابة مقال احترافي حول الموضوع التالي: {{{topic}}}.

    يجب أن يكون المقال:
    - بعنوان جذاب ومناسب للموضوع.
    - مكتوب بلغة عربية فصحى وسليمة.
    - منسق باستخدام Markdown (استخدم العناوين الفرعية، القوائم النقطية، والنصوص العريضة).
    - يستهدف أصحاب الأعمال والمسوقين الرقميين.
    - عملي ويقدم نصائح قابلة للتطبيق.
  `,
});

// Define the main flow for generating the blog post.
const generateBlogPostFlow = ai.defineFlow(
  {
    name: 'generateBlogPostFlow',
    inputSchema: BlogPostInputSchema,
    outputSchema: BlogPostOutputSchema,
  },
  async (input) => {
    // Call the AI model with the defined prompt and the user's input.
    const { output } = await blogPostPrompt(input);

    // The 'output' is guaranteed to be non-null and will conform to BlogPostOutputSchema
    // because of the structured output configuration in the prompt.
    return output!;
  }
);
