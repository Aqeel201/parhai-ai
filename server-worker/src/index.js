import { createApp } from './app.js';
import { d1Store, memoryStore } from './store.js';
import { workersAiProvider } from './ai.js';

let cached;
export default {
  async fetch(request, env) {
    if (!cached) {
      cached = createApp({
        store: env.DB ? d1Store(env.DB) : memoryStore(),
        provider: env.AI ? workersAiProvider(env.AI, env.AI_MODEL || undefined) : null,
        jwtSecret: env.JWT_SECRET,
        dailyFree: Number(env.DAILY_FREE || 5),
        globalDailyCap: Number(env.GLOBAL_DAILY_CAP || 250),
        perMinute: Number(env.PER_MINUTE || 6),
      });
    }
    return cached(request);
  },
};
