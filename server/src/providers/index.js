import { mockProvider } from './mock.js';
import { geminiProvider } from './gemini.js';
import { groqProvider } from './groq.js';
import { cloudflareProvider } from './cloudflare.js';

/** Picks the AI provider from AI_PROVIDER (mock | gemini | groq | cloudflare). */
export function createProvider(env = process.env, fetchImpl = fetch) {
  switch ((env.AI_PROVIDER || 'mock').toLowerCase()) {
    case 'gemini': return geminiProvider({ apiKey: env.GEMINI_API_KEY, model: env.GEMINI_MODEL || undefined, fetchImpl });
    case 'groq': return groqProvider({ apiKey: env.GROQ_API_KEY, model: env.GROQ_MODEL || undefined, visionModel: env.GROQ_VISION_MODEL || undefined, fetchImpl });
    case 'cloudflare': return cloudflareProvider({ accountId: env.CLOUDFLARE_ACCOUNT_ID, apiToken: env.CLOUDFLARE_API_TOKEN, model: env.CLOUDFLARE_MODEL || undefined, fetchImpl });
    default: return mockProvider;
  }
}
export { mockProvider };
