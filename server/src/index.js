import 'dotenv/config';
import crypto from 'node:crypto';
import { createApp } from './app.js';
import { createStore } from './store.js';
import { createProvider } from './providers/index.js';

const port = Number(process.env.PORT || 4000);
let jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  jwtSecret = crypto.randomBytes(32).toString('hex');
  console.warn('[parhai-ai] JWT_SECRET not set: using a random one (sessions reset on restart).');
}
const store = await createStore();
const provider = createProvider();
const app = createApp({ store, provider, jwtSecret, fallbackToMock: process.env.AI_FALLBACK_TO_MOCK !== 'false' });
app.listen(port, () => console.log(`[parhai-ai] API on :${port} · AI provider: ${provider.name} · store: ${store.kind}`));
