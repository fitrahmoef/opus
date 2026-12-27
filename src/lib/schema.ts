export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS archives (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    region TEXT NOT NULL,
    language TEXT NOT NULL,
    speech_lang TEXT NOT NULL,
    script TEXT,
    summary TEXT NOT NULL,
    content_local TEXT NOT NULL,
    content_id TEXT NOT NULL,
    audio_url TEXT,
    source_name TEXT NOT NULL,
    source_url TEXT,
    recorded_year INTEGER,
    license_type TEXT NOT NULL,
    verification_status TEXT NOT NULL DEFAULT 'pending'
      CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    contributor_name TEXT,
    curator_note TEXT,
    quiz TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS archives_by_status
    ON archives (verification_status, created_at)`,
  `CREATE TABLE IF NOT EXISTS recordings (
    archive_id TEXT PRIMARY KEY REFERENCES archives (id) ON DELETE CASCADE,
    mime TEXT NOT NULL,
    data BLOB NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS readers (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE,
    google_id TEXT UNIQUE,
    display_name TEXT NOT NULL,
    password_hash TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS login_failures (
    username TEXT PRIMARY KEY,
    failures INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS loans (
    reader_id TEXT NOT NULL REFERENCES readers (id) ON DELETE CASCADE,
    book_slug TEXT NOT NULL,
    due_at INTEGER NOT NULL,
    PRIMARY KEY (reader_id, book_slug)
  )`,
  `CREATE TABLE IF NOT EXISTS saved_archives (
    reader_id TEXT NOT NULL REFERENCES readers (id) ON DELETE CASCADE,
    archive_id TEXT NOT NULL REFERENCES archives (id) ON DELETE CASCADE,
    PRIMARY KEY (reader_id, archive_id)
  )`,
  `CREATE TABLE IF NOT EXISTS quiz_results (
    reader_id TEXT NOT NULL REFERENCES readers (id) ON DELETE CASCADE,
    archive_id TEXT NOT NULL REFERENCES archives (id) ON DELETE CASCADE,
    correct INTEGER NOT NULL,
    total INTEGER NOT NULL,
    PRIMARY KEY (reader_id, archive_id)
  )`,
  `CREATE TABLE IF NOT EXISTS curators (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  // Arsip bawaan yang dihapus kurator dicatat, supaya tidak ditanam lagi saat server menyala.
  `CREATE TABLE IF NOT EXISTS removed_seeds (id TEXT PRIMARY KEY)`,
  `CREATE TABLE IF NOT EXISTS book_edits (
    slug TEXT PRIMARY KEY,
    data TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS images (
    owner TEXT PRIMARY KEY,
    version TEXT NOT NULL,
    mime TEXT NOT NULL,
    data BLOB NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS map_assets (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    model TEXT NOT NULL,
    east REAL NOT NULL,
    north REAL NOT NULL,
    region TEXT,
    archive_slug TEXT,
    source_name TEXT,
    source_url TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS ask_usage (
    id TEXT PRIMARY KEY,
    uses INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
]
