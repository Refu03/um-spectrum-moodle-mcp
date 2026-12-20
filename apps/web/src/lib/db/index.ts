import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

function resolveDbPath(): string {
  const configured = process.env.SQLITE_DB_PATH;
  if (configured && configured.trim()) {
    return path.isAbsolute(configured)
      ? configured
      : path.resolve(process.cwd(), "..", "..", configured);
  }
  // When running inside apps/web, store DB in repo-root/data/moodle-study.db
  const rootCandidate = path.resolve(process.cwd(), "..", "..", "data");
  const localCandidate = path.resolve(process.cwd(), "data");
  const baseDir = fs.existsSync(path.resolve(process.cwd(), "..", "..", "package.json"))
    ? rootCandidate
    : localCandidate;
  return path.join(baseDir, "moodle-study.db");
}

function initializeTables(sqlite: Database.Database): void {
  sqlite.pragma("journal_mode = WAL");
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS study_notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER,
      course_name TEXT,
      topic TEXT NOT NULL DEFAULT 'General',
      title TEXT NOT NULL,
      content_markdown TEXT NOT NULL DEFAULT '',
      source_refs_json TEXT NOT NULL DEFAULT '[]',
      is_ai_draft INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS flashcards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER,
      course_name TEXT,
      topic TEXT NOT NULL DEFAULT 'General',
      card_type TEXT NOT NULL DEFAULT 'concept',
      front TEXT NOT NULL,
      back TEXT NOT NULL,
      source_ref TEXT NOT NULL DEFAULT 'User-authored',
      difficulty TEXT NOT NULL DEFAULT 'new',
      review_count INTEGER NOT NULL DEFAULT 0,
      next_review_at INTEGER,
      last_reviewed_at INTEGER,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS practice_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER,
      course_name TEXT,
      topic TEXT NOT NULL,
      difficulty TEXT NOT NULL DEFAULT 'intermediate',
      question_type TEXT NOT NULL DEFAULT 'mixed',
      total_questions INTEGER NOT NULL DEFAULT 0,
      correct_count INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active',
      created_at INTEGER NOT NULL,
      completed_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS practice_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL,
      question_index INTEGER NOT NULL,
      question_text TEXT NOT NULL,
      options_json TEXT NOT NULL DEFAULT '[]',
      correct_answer TEXT NOT NULL,
      explanation TEXT NOT NULL,
      source_ref TEXT NOT NULL DEFAULT 'AI-Generated Practice',
      is_ai_generated INTEGER NOT NULL DEFAULT 1,
      user_answer TEXT,
      is_correct INTEGER,
      answered_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS study_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER,
      course_name TEXT,
      assignment_id INTEGER,
      title TEXT NOT NULL,
      plan_type TEXT NOT NULL DEFAULT 'daily',
      scheduled_date TEXT NOT NULL,
      start_time TEXT,
      duration_minutes INTEGER NOT NULL DEFAULT 60,
      status TEXT NOT NULL DEFAULT 'planned',
      notes TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS study_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      course_id INTEGER,
      topic TEXT,
      metadata_json TEXT NOT NULL DEFAULT '{}',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS document_cache (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      file_url_hash TEXT NOT NULL,
      file_url TEXT NOT NULL,
      filename TEXT NOT NULL,
      course_id INTEGER,
      course_name TEXT,
      section_name TEXT,
      mime_type TEXT NOT NULL,
      total_units INTEGER NOT NULL DEFAULT 0,
      unit_type TEXT NOT NULL DEFAULT 'section',
      units_json TEXT NOT NULL DEFAULT '[]',
      extracted_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS learning_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_slug TEXT NOT NULL,
      topic_slug TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'not_started',
      checks_passed INTEGER NOT NULL DEFAULT 0,
      checks_total INTEGER NOT NULL DEFAULT 0,
      last_viewed_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      UNIQUE(subject_slug, topic_slug)
    );
  `);
}

let cachedDb: ReturnType<typeof drizzle<typeof schema>> | null = null;
let cachedSqlite: Database.Database | null = null;

export function getDb() {
  if (cachedDb) return cachedDb;
  const dbPath = resolveDbPath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const sqlite = new Database(dbPath);
  initializeTables(sqlite);
  cachedSqlite = sqlite;
  cachedDb = drizzle(sqlite, { schema });
  return cachedDb;
}

export function getDbPath(): string {
  return resolveDbPath();
}

export function getSqliteInstance(): Database.Database {
  if (!cachedSqlite) {
    getDb();
  }
  return cachedSqlite!;
}
