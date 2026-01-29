import Database from "better-sqlite3";
import fs from "fs";
import { randomUUID } from "crypto"; // ✅ Change 1: 'uuid' hataya, 'crypto' lagaya

class UserDatabase {
  public db: any; // ✅ Change 2: Type error hatane ke liye 'any'

  constructor() {
    if (!fs.existsSync("./data")) {
      fs.mkdirSync("./data");
    }
    this.db = new Database("./data/users.db");
    this.init();
  }

  init() {
    // 1. Users Table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE,
        name TEXT,
        password_hash TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 2. Sessions Table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        user_id TEXT,
        expires_at DATETIME
      )
    `);

    // 3. SMTP Configs Table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS user_smtp_configs (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        name TEXT,
        host TEXT,
        port INTEGER,
        secure INTEGER,
        user TEXT,
        pass TEXT,
        from_email TEXT,
        from_name TEXT,
        is_default INTEGER
      )
    `);

    // 4. Email Logs Table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS email_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT,
        email TEXT,
        subject TEXT,
        status TEXT,
        error_message TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  // --- User Functions ---
  async createUser(email: string, name: string, pass: string) {
    const id = randomUUID(); // ✅ Change 3: uuidv4() ki jagah randomUUID()
    this.db.prepare("INSERT INTO users (id, email, name, password_hash) VALUES (?, ?, ?, ?)").run(id, email, name, pass);
    return id;
  }
  async authenticateUser(email: string, pass: string) {
    return this.db.prepare("SELECT * FROM users WHERE email = ? AND password_hash = ?").get(email, pass) as any;
  }
  async createSession(userId: string) {
    const token = randomUUID(); // ✅ Change 4: randomUUID()
    this.db.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(token, userId, new Date(Date.now() + 86400000).toISOString());
    return token;
  }
  validateSession(token: string) {
    const session = this.db.prepare("SELECT * FROM sessions WHERE token = ?").get(token) as any;
    if (!session || new Date(session.expires_at) < new Date()) return null;
    return this.db.prepare("SELECT * FROM users WHERE id = ?").get(session.user_id) as any;
  }
  deleteSession(token: string) {
    this.db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
  }

  // --- SMTP Config Functions ---
  getUserSMTPConfigs(userId: string) {
    return this.db.prepare("SELECT * FROM user_smtp_configs WHERE user_id = ?").all(userId);
  }
  async createSMTPConfig(userId: string, data: any) {
    const id = randomUUID(); // ✅ Change 5: randomUUID()
    this.db.prepare(`INSERT INTO user_smtp_configs (id, user_id, name, host, port, secure, user, pass, from_email, from_name, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(id, userId, data.name, data.host, data.port, data.secure, data.user, data.pass, data.from_email, data.from_name, data.is_default);
    return id;
  }
  getSMTPConfigById(id: string) {
    try { return this.db.prepare("SELECT * FROM user_smtp_configs WHERE id = ?").get(id) as any; } catch (e) { return null; }
  }

  // --- Log Functions ---
  logEmail(userId: string, email: string, subject: string, status: string, errorMessage: string = "") {
    try {
      this.db.prepare("INSERT INTO email_logs (user_id, email, subject, status, error_message) VALUES (?, ?, ?, ?, ?)").run(userId, email, subject, status, errorMessage);
    } catch (e) { console.error("Logging failed", e); }
  }

  getUserLogs(userId: string) {
    return this.db.prepare("SELECT * FROM email_logs WHERE user_id = ? ORDER BY created_at DESC").all(userId);
  }
}

export const userDatabase = new UserDatabase();