import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database(path.join(__dirname, "../data.db"));

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT,
    balance INTEGER DEFAULT 100,
    daily_last_claimed INTEGER DEFAULT 0,
    inventory TEXT DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS infractions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    moderator_id TEXT,
    type TEXT,
    reason TEXT,
    created_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS guild_settings (
    server_id TEXT PRIMARY KEY,
    prefix TEXT DEFAULT '!',
    mod_role TEXT
  );
`);

// ─── User Helpers ──────────────────────────────
export function getUser(userId: string) {
  let user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as any;
  if (!user) {
    db.prepare("INSERT INTO users (id, balance) VALUES (?, ?)").run(userId, 100);
    user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
  }
  return user;
}

export function updateBalance(userId: string, amount: number) {
  db.prepare("UPDATE users SET balance = balance + ? WHERE id = ?").run(amount, userId);
}

// ─── Infraction Helpers ────────────────────────
export function logInfraction(userId: string, moderatorId: string, type: string, reason: string) {
  db.prepare(
    "INSERT INTO infractions (user_id, moderator_id, type, reason, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(userId, moderatorId, type, reason, Date.now());
}

export function getInfractions(userId: string, limit: number = 10) {
  return db
    .prepare("SELECT * FROM infractions WHERE user_id = ? ORDER BY created_at DESC LIMIT ?")
    .all(userId, limit) as any[];
}

// ─── Guild Settings ────────────────────────────
export function getPrefix(serverId: string): string {
  const row = db.prepare("SELECT prefix FROM guild_settings WHERE server_id = ?").get(serverId) as
    | { prefix: string }
    | undefined;
  return row?.prefix ?? "!";
}

export function setPrefix(serverId: string, prefix: string) {
  db.prepare(
    "INSERT INTO guild_settings (server_id, prefix) VALUES (?, ?) ON CONFLICT(server_id) DO UPDATE SET prefix = ?"
  ).run(serverId, prefix, prefix);
}

export default db;