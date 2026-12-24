// Cloudflare Workers AI (free 10,000 Neurons/day). Text only in this version.
import { SYSTEM_PROMPT, userPrompt, parseAnswer } from './prompt.js';

export function cloudflareProvider({ accountId, apiToken, model = '@cf/meta/llama-3.1-8b-instruct', fetchImpl = fetch } = {}) {
  if (!accountId || !apiToken) throw new Error('CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN are required');
  return {
    name: 'cloudflare',
    async ask({ text, imageBase64, lang }) {
      if (imageBase64 && !text) throw new Error('Cloudflare provider in this version needs text; use gemini or groq for photos');
      const res = await fetchImpl(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiToken}` },
        body: JSON.stringify({ messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: userPrompt({ text, lang }) }], max_tokens: 2048 }),
      });
      if (!res.ok) throw new Error(`Cloudflare HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const data = await res.json();
      return { ...parseAnswer(data?.result?.response, text), provider: 'cloudflare' };
    },
  };
}
