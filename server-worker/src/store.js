// Storage: Cloudflare D1 in production, an in-memory store for tests / local dev.
export function d1Store(db) {
  const row = (r) => r && { id: r.id, email: r.email, name: r.name, dob: r.dob, passwordHash: r.password_hash, plan: r.plan, confirmed18At: r.confirmed18_at };
  return {
    kind: 'd1',
    async findByEmail(email) { return row(await db.prepare('SELECT * FROM users WHERE email = ?1').bind(String(email).toLowerCase()).first()); },
    async findById(id) { return row(await db.prepare('SELECT * FROM users WHERE id = ?1').bind(String(id)).first()); },
    async create(u) {
      const id = crypto.randomUUID();
      await db.prepare('INSERT INTO users (id, email, name, dob, password_hash, plan, confirmed18_at, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)')
        .bind(id, String(u.email).toLowerCase(), u.name, u.dob, u.passwordHash, u.plan || 'free', u.confirmed18At, new Date().toISOString()).run();
      return { ...u, id, email: String(u.email).toLowerCase() };
    },
    async usage(k, day) { const r = await db.prepare('SELECT n FROM usage WHERE k = ?1 AND day = ?2').bind(k, day).first(); return r ? Number(r.n) : 0; },
    async addUsage(k, day) {
      await db.prepare('INSERT INTO usage (k, day, n) VALUES (?1, ?2, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1').bind(k, day).run();
    },
  };
}
export function memoryStore() {
  const users = new Map(); const use = new Map();
  return {
    kind: 'memory',
    async findByEmail(email) { return [...users.values()].find((u) => u.email === String(email).toLowerCase()) || null; },
    async findById(id) { return users.get(id) || null; },
    async create(u) { const id = crypto.randomUUID(); const x = { ...u, id, email: String(u.email).toLowerCase() }; users.set(id, x); return x; },
    async usage(k, day) { return use.get(`${k}|${day}`) || 0; },
    async addUsage(k, day) { use.set(`${k}|${day}`, (use.get(`${k}|${day}`) || 0) + 1); },
  };
}
