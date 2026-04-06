import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import fs from 'fs';
import path from 'path';

const dbFile = process.env.DB_FILE || './data/timekeeper.sqlite';

export async function initDb() {
  const resolved = path.resolve(process.cwd(), dbFile);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });

  const db = await open({
    filename: resolved,
    driver: sqlite3.Database
  });

  await db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      UNIQUE(client_id, name),
      FOREIGN KEY(client_id) REFERENCES clients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS time_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      event_type TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      client_id INTEGER NOT NULL,
      project_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      hours REAL NOT NULL,
      description TEXT,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(client_id) REFERENCES clients(id),
      FOREIGN KEY(project_id) REFERENCES projects(id)
    );
  `);

  const seedClients = ['Acme Corp', 'Globex', 'Umbrella'];
  for (const name of seedClients) {
    await db.run('INSERT OR IGNORE INTO clients(name) VALUES(?)', [name]);
  }

  const clients = await db.all('SELECT * FROM clients');
  const projectSeed = {
    'Acme Corp': ['Website Revamp', 'Internal Tools'],
    Globex: ['Mobile App', 'API Integration'],
    Umbrella: ['QA Automation', 'Reporting Suite']
  };

  for (const client of clients) {
    for (const pname of projectSeed[client.name] || []) {
      await db.run('INSERT OR IGNORE INTO projects(client_id, name) VALUES(?, ?)', [client.id, pname]);
    }
  }

  return db;
}
