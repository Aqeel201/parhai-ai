// Storage: Cloudflare D1 in production, an in-memory store with the same behaviour for tests / local dev.
// Tables: users, usage (daily counters), user_data (account sync, last-write-wins per key),
// user_week (weekly XP for leaderboards), groups + group_members (study groups), feedback (no PII).

export function d1Store(db) {
  const row = (r) => r && { id: r.id, email: r.email, name: r.name, dob: r.dob, passwordHash: r.password_hash, plan: r.plan, confirmed18At: r.confirmed18_at };
  const grp = (r) => r && { id: r.id, code: r.code, name: r.name, ownerId: r.owner_id, createdAt: r.created_at };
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
    async setPassword(id, hash) { await db.prepare('UPDATE users SET password_hash = ?2 WHERE id = ?1').bind(id, hash).run(); },
    async usage(k, day) { const r = await db.prepare('SELECT n FROM usage WHERE k = ?1 AND day = ?2').bind(k, day).first(); return r ? Number(r.n) : 0; },
    async addUsage(k, day) {
      await db.prepare('INSERT INTO usage (k, day, n) VALUES (?1, ?2, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1').bind(k, day).run();
    },
    // ---- sync ----
    async getData(userId) {
      const { results } = await db.prepare('SELECT k, v, updated_at FROM user_data WHERE user_id = ?1').bind(userId).all();
      return (results || []).map((r) => ({ k: r.k, v: JSON.parse(r.v), updatedAt: Number(r.updated_at) }));
    },
    /** Writes only when updatedAt is newer than what is stored (last write wins). Returns true if applied. */
    async putData(userId, k, v, updatedAt) {
      const r = await db.prepare(
        'INSERT INTO user_data (user_id, k, v, updated_at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(user_id, k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at WHERE excluded.updated_at > user_data.updated_at',
      ).bind(userId, k, JSON.stringify(v), updatedAt).run();
      return (r?.meta?.changes ?? 0) > 0;
    },
    async setWeekXp(userId, week, xp) {
      await db.prepare('INSERT INTO user_week (user_id, week, xp) VALUES (?1, ?2, ?3) ON CONFLICT(user_id, week) DO UPDATE SET xp = excluded.xp').bind(userId, week, xp).run();
    },
    // ---- groups ----
    async createGroup(g) {
      await db.prepare('INSERT INTO study_groups (id, code, name, owner_id, created_at) VALUES (?1, ?2, ?3, ?4, ?5)').bind(g.id, g.code, g.name, g.ownerId, new Date().toISOString()).run();
      return g;
    },
    async groupByCode(code) { return grp(await db.prepare('SELECT * FROM study_groups WHERE code = ?1').bind(code).first()); },
    async groupById(id) { return grp(await db.prepare('SELECT * FROM study_groups WHERE id = ?1').bind(id).first()); },
    async memberCount(groupId) { const r = await db.prepare('SELECT COUNT(*) AS n FROM group_members WHERE group_id = ?1').bind(groupId).first(); return Number(r?.n || 0); },
    async isMember(groupId, userId) { return !!(await db.prepare('SELECT 1 AS x FROM group_members WHERE group_id = ?1 AND user_id = ?2').bind(groupId, userId).first()); },
    async addMember(groupId, userId, displayName) {
      await db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id, display_name, joined_at) VALUES (?1, ?2, ?3, ?4)').bind(groupId, userId, displayName, new Date().toISOString()).run();
    },
    async removeMember(groupId, userId) {
      await db.prepare('DELETE FROM group_members WHERE group_id = ?1 AND user_id = ?2').bind(groupId, userId).run();
      if ((await this.memberCount(groupId)) === 0) await db.prepare('DELETE FROM study_groups WHERE id = ?1').bind(groupId).run();
    },
    async groupsOf(userId) {
      const { results } = await db.prepare('SELECT g.* FROM study_groups g JOIN group_members m ON m.group_id = g.id WHERE m.user_id = ?1 ORDER BY m.joined_at').bind(userId).all();
      return (results || []).map(grp);
    },
    async board(groupId, week) {
      const { results } = await db.prepare(
        'SELECT m.user_id, m.display_name, COALESCE(w.xp, 0) AS xp FROM group_members m LEFT JOIN user_week w ON w.user_id = m.user_id AND w.week = ?2 WHERE m.group_id = ?1 ORDER BY xp DESC, m.joined_at ASC',
      ).bind(groupId, week).all();
      return (results || []).map((r) => ({ userId: r.user_id, name: r.display_name, xp: Number(r.xp) }));
    },
    /** Deletes the account and everything tied to it (sync data, weekly XP, group memberships, usage). Feedback has no account id. */
    async deleteUser(id) {
      const { results } = await db.prepare('SELECT group_id FROM group_members WHERE user_id = ?1').bind(id).all();
      const groups = (results || []).map((r) => r.group_id);
      await db.batch([
        db.prepare('DELETE FROM user_data WHERE user_id = ?1').bind(id),
        db.prepare('DELETE FROM user_week WHERE user_id = ?1').bind(id),
        db.prepare('DELETE FROM group_members WHERE user_id = ?1').bind(id),
        db.prepare('DELETE FROM usage WHERE k = ?1').bind('u:' + id),
        db.prepare('DELETE FROM study_groups WHERE owner_id = ?1 AND id NOT IN (SELECT group_id FROM group_members)').bind(id),
        db.prepare('DELETE FROM users WHERE id = ?1').bind(id),
      ]);
      for (const g of groups) if ((await this.memberCount(g)) === 0) await db.prepare('DELETE FROM study_groups WHERE id = ?1').bind(g).run();
      return { groupsLeft: groups.length };
    },
    // ---- feedback ----
    async addFeedback(f) {
      await db.prepare(
        'INSERT INTO feedback (answer_id, kind, reason, note, question, answer, topic, subject, model, day, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11) ON CONFLICT(answer_id, kind) DO UPDATE SET reason = excluded.reason, note = excluded.note, created_at = excluded.created_at',
      ).bind(f.answerId, f.kind, f.reason, f.note, f.question, f.answer, f.topic, f.subject, f.model, f.day, new Date().toISOString()).run();
    },
  };
}

export function memoryStore() {
  const users = new Map(); const use = new Map(); const data = new Map(); const weeks = new Map();
  const groups = new Map(); const members = []; const feedback = new Map();
  let tick = 0;
  return {
    kind: 'memory',
    _feedback: feedback,
    async findByEmail(email) { return [...users.values()].find((u) => u.email === String(email).toLowerCase()) || null; },
    async findById(id) { return users.get(id) || null; },
    async create(u) { const id = crypto.randomUUID(); const x = { ...u, id, email: String(u.email).toLowerCase() }; users.set(id, x); return x; },
    async setPassword(id, hash) { const u = users.get(id); if (u) u.passwordHash = hash; },
    async usage(k, day) { return use.get(`${k}|${day}`) || 0; },
    async addUsage(k, day) { use.set(`${k}|${day}`, (use.get(`${k}|${day}`) || 0) + 1); },
    async getData(userId) { return [...data.entries()].filter(([key]) => key.startsWith(userId + '|')).map(([key, r]) => ({ k: key.split('|')[1], v: structuredClone(r.v), updatedAt: r.updatedAt })); },
    async putData(userId, k, v, updatedAt) {
      const cur = data.get(`${userId}|${k}`);
      if (cur && !(updatedAt > cur.updatedAt)) return false;
      data.set(`${userId}|${k}`, { v: structuredClone(v), updatedAt }); return true;
    },
    async setWeekXp(userId, week, xp) { weeks.set(`${userId}|${week}`, xp); },
    async createGroup(g) { groups.set(g.id, { ...g }); return g; },
    async groupByCode(code) { return [...groups.values()].find((g) => g.code === code) || null; },
    async groupById(id) { return groups.get(id) || null; },
    async memberCount(groupId) { return members.filter((m) => m.groupId === groupId).length; },
    async isMember(groupId, userId) { return members.some((m) => m.groupId === groupId && m.userId === userId); },
    async addMember(groupId, userId, name) { if (!(await this.isMember(groupId, userId))) members.push({ groupId, userId, name, at: tick++ }); },
    async removeMember(groupId, userId) {
      const i = members.findIndex((m) => m.groupId === groupId && m.userId === userId);
      if (i >= 0) members.splice(i, 1);
      if ((await this.memberCount(groupId)) === 0) groups.delete(groupId);
    },
    async groupsOf(userId) { return members.filter((m) => m.userId === userId).sort((a, b) => a.at - b.at).map((m) => groups.get(m.groupId)).filter(Boolean); },
    async board(groupId, week) {
      return members.filter((m) => m.groupId === groupId)
        .map((m) => ({ userId: m.userId, name: m.name, xp: weeks.get(`${m.userId}|${week}`) || 0, at: m.at }))
        .sort((a, b) => b.xp - a.xp || a.at - b.at).map(({ at, ...r }) => r);
    },
    async deleteUser(id) {
      const gs = members.filter((m) => m.userId === id).map((m) => m.groupId);
      for (const g of gs) await this.removeMember(g, id);
      for (const k of [...data.keys()]) if (k.startsWith(id + '|')) data.delete(k);
      for (const k of [...weeks.keys()]) if (k.startsWith(id + '|')) weeks.delete(k);
      for (const k of [...use.keys()]) if (k.startsWith('u:' + id + '|')) use.delete(k);
      users.delete(id);
      return { groupsLeft: gs.length };
    },
    _has(id) { return users.has(id) || [...data.keys()].some((k) => k.startsWith(id + '|')) || members.some((m) => m.userId === id) || [...weeks.keys()].some((k) => k.startsWith(id + '|')) || [...use.keys()].some((k) => k.startsWith('u:' + id + '|')); },
    async addFeedback(f) { feedback.set(`${f.answerId}|${f.kind}`, { ...f }); },
  };
}
