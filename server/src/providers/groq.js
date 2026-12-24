// Groq (free tier, OpenAI-compatible). Text model + a vision model for photos.
import { SYSTEM_PROMPT, userPrompt, parseAnswer } from './prompt.js';

export function groqProvider({ apiKey, model = 'llama-3.3-70b-versatile', visionModel = 'meta-llama/llama-4-scout-17b-16e-instruct', fetchImpl = fetch } = {}) {
  if (!apiKey) throw new Error('GROQ_API_KEY is not set');
  return {
    name: 'groq',
    async ask({ text, imageBase64, mimeType = 'image/jpeg', lang }) {
      const content = imageBase64
        ? [{ type: 'text', text: userPrompt({ text, lang }) }, { type: 'image_url', image_url: { url: `data:${mimeType};base64,${imageBase64}` } }]
        : userPrompt({ text, lang });
      const res = await fetchImpl('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: imageBase64 ? visionModel : model, temperature: 0.2, max_tokens: 2048,
          response_format: { type: 'json_object' },
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content }],
        }),
      });
      if (!res.ok) throw new Error(`Groq HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const data = await res.json();
      return { ...parseAnswer(data?.choices?.[0]?.message?.content, text), provider: 'groq' };
    },
  };
}
