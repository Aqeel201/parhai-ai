// User store. Default: JSON file (data/users.json). NODE_ENV=test or STORE=memory: in-memory.
// MONGODB_URI set: MongoDB (optional dependency "mongodb").
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export function memoryStore(initial = []) {
  const users = [...initial];
  return {
    kind: 'memory',
    async findByEmail(email) { return users.find((u) => u.email === email.toLowerCase()) || null; },
    async findById(id) { return users.find((u) => u.id === id) || null; },
    async create(u) { const user = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...u, email: u.email.toLowerCase() }; users.push(user); return user; },
    async count() { return users.length; },
  };
}

export function fileStore(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const load = () => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return []; } };
  const mem = memoryStore(load());
  return {
    kind: 'file',
    findByEmail: mem.findByEmail,
    findById: mem.findById,
    count: mem.count,
    async create(u) {
      const user = await mem.create(u);
      const list = load(); list.push(user);
      fs.writeFileSync(file, JSON.stringify(list, null, 2));
      return user;
    },
  };
}

export async function mongoStore(uri) {
  const { MongoClient } = await import('mongodb');
  const client = new MongoClient(uri);
  await client.connect();
  const col = client.db(process.env.MONGODB_DB || 'parhai_ai').collection('users');
  await col.createIndex({ email: 1 }, { unique: true });
  const clean = (d) => (d ? { ...d, _id: undefined } : null);
  return {
    kind: 'mongodb',
    async findByEmail(email) { return clean(await col.findOne({ email: email.toLowerCase() })); },
    async findById(id) { return clean(await col.findOne({ id })); },
    async create(u) { const user = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...u, email: u.email.toLowerCase() }; await col.insertOne({ ...user }); return user; },
    async count() { return col.countDocuments(); },
  };
}

export async function createStore(env = process.env) {
  if (env.MONGODB_URI) return mongoStore(env.MONGODB_URI);
  if (env.NODE_ENV === 'test' || env.STORE === 'memory') return memoryStore();
  return fileStore(env.DATA_FILE || path.resolve('data/users.json'));
}
