// Workers AI provider (free 10,000 Neurons/day). Vision-capable models, so photos work too.
// Primary: Gemma 4 26B-A4B (fast, cheap, reads images). Backup: Mistral Small 3.1 24B (also vision).
import { SYSTEM_PROMPT, userPrompt, parseAnswer } from '../../server/src/providers/prompt.js';

export const DEFAULT_MODEL = '@cf/google/gemma-4-26b-a4b-it';
export const BACKUP_MODEL = '@cf/mistralai/mistral-small-3.1-24b-instruct';

const withTimeout = (p, ms) => new Promise((resolve, reject) => {
  const t = setTimeout(() => reject(new Error(`AI timeout after ${ms} ms`)), ms);
  p.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
});

export function workersAiProvider(ai, model = DEFAULT_MODEL, { backup = BACKUP_MODEL, timeoutMs = 30000 } = {}) {
  if (!ai || typeof ai.run !== 'function') throw new Error('AI binding missing');
  const runOne = async (m, { text, imageBase64, mimeType, lang }) => {
    const prompt = userPrompt({ text, lang });
    const content = imageBase64
      ? [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: `data:${mimeType};base64,${imageBase64}` } }]
      : prompt;
    const input = { messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content }], max_tokens: 2500, temperature: 0.2 };
    if (m.includes('gemma-4')) input.chat_template_kwargs = { enable_thinking: false }; // thinking off: ~3x fewer tokens, much faster
    const out = await withTimeout(ai.run(m, input), timeoutMs);
    const raw = out?.choices?.[0]?.message?.content ?? out?.response ?? '';
    if (typeof raw === 'string' && !raw.trim()) throw new Error('Empty AI reply');
    const a = parseAnswer(raw, text);
    if (!a.answer || a.answer === 'See the explanation above.') throw new Error('AI reply was not valid JSON');
    return { ...a, provider: 'cloudflare-workers-ai', model: m, ai: true };
  };
  return {
    name: 'cloudflare-workers-ai',
    model,
    async ask({ text, imageBase64, mimeType = 'image/jpeg', lang }) {
      try { return await runOne(model, { text, imageBase64, mimeType, lang }); } catch (e) {
        if (!backup || backup === model) throw e;
        console.error('[ai] primary failed, trying backup:', e?.message || e);
        return runOne(backup, { text, imageBase64, mimeType, lang });
      }
    },
  };
}
