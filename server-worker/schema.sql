CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  dob TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free',
  confirmed18_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS usage (
  k TEXT NOT NULL,
  day TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (k, day)
);
-- v0.4.0: account sync, study groups, weekly XP, answer feedback
CREATE TABLE IF NOT EXISTS user_data (
  user_id TEXT NOT NULL,
  k TEXT NOT NULL,
  v TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, k)
);
CREATE TABLE IF NOT EXISTS user_week (
  user_id TEXT NOT NULL,
  week TEXT NOT NULL,
  xp INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, week)
);
CREATE TABLE IF NOT EXISTS study_groups (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  owner_id TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS group_members (
  group_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  joined_at TEXT NOT NULL,
  PRIMARY KEY (group_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_members_user ON group_members (user_id);
-- feedback holds no account id, email or IP; question/answer text is redacted and truncated
CREATE TABLE IF NOT EXISTS feedback (
  answer_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  reason TEXT,
  note TEXT,
  question TEXT,
  answer TEXT,
  topic TEXT,
  subject TEXT,
  model TEXT,
  day TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (answer_id, kind)
);
