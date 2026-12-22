import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

// This function determines which plugins to use based on the environment.
function configurePlugins() {
  const plugins = [];
  
  // Only add the Google AI plugin if the API key is provided.
  if (process.env.GEMINI_API_KEY) {
    console.log("Configuring Google AI plugin...");
    plugins.push(googleAI({ apiKey: process.env.GEMINI_API_KEY }));
  } else {
    // In development, it's okay for the key to be missing.
    // In production, you might want to throw an error if the key is essential.
    if (process.env.NODE_ENV !== 'production') {
      console.warn("GEMINI_API_KEY is not set. AI-related features will be disabled.");
    }
  }
  
  return plugins;
}

// Initialize Genkit with the configured plugins.
export const ai = genkit({
  plugins: configurePlugins(),
});
