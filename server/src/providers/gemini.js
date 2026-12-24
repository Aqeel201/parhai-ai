// Google Gemini (free tier). Default model gemini-2.5-flash-lite (text + image input).
// Free-tier prompts may be used by Google to improve products, so callers must redact first.
import { SYSTEM_PROMPT, userPrompt, parseAnswer } from './prompt.js';

export function geminiProvider({ apiKey, model = 'gemini-2.5-flash-lite', fetchImpl = fetch } = {}) {
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set');
  return {
    name: 'gemini',
    async ask({ text, imageBase64, mimeType = 'image/jpeg', lang }) {
      const parts = [{ text: userPrompt({ text, lang }) }];
      if (imageBase64) parts.push({ inline_data: { mime_type: mimeType, data: imageBase64 } });
      const res = await fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ role: 'user', parts }],
          generationConfig: { temperature: 0.2, responseMimeType: 'application/json', maxOutputTokens: 2048 },
        }),
      });
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const data = await res.json();
      const out = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
      return { ...parseAnswer(out, text), provider: 'gemini' };
    },
  };
}
