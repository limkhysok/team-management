import sqlite3 from 'sqlite3';
import { open, type Database } from 'sqlite';

let db: Database | null = null;

async function initializeDb() {
  const newDb = await open({
    filename: './database.db',
    driver: sqlite3.Database,
  });

  await newDb.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      ownerId TEXT NOT NULL,
      members TEXT,
      createdAt INTEGER NOT NULL
    );
  `);
  
  return newDb;
}

export async function getDb() {
  if (!db) {
    db = await initializeDb();
  }
  return db;
}
