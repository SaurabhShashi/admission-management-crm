// ============================================================
// DB.JS — sql.js (WebAssembly SQLite, no native compilation)
// ============================================================
const path = require('path');
const fs = require('fs');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'admission.db');

let db = null;

async function initDb() {
  if (db) return db;

  // Ensure data directory exists
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

  const initSqlJs = require('sql.js');
  const SQL = await initSqlJs();

  // Load existing DB file or create new
  let fileBuffer = null;
  if (fs.existsSync(DB_FILE)) {
    fileBuffer = fs.readFileSync(DB_FILE);
  }
  db = fileBuffer ? new SQL.Database(fileBuffer) : new SQL.Database();

  db.run('PRAGMA foreign_keys = ON;');

  // Setup schema
  db.run(`
    CREATE TABLE IF NOT EXISTS institutions (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, code TEXT NOT NULL UNIQUE,
      address TEXT, phone TEXT, email TEXT, status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS campuses (
      id TEXT PRIMARY KEY, institution_id TEXT NOT NULL, name TEXT NOT NULL, code TEXT NOT NULL,
      address TEXT, status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS departments (
      id TEXT PRIMARY KEY, campus_id TEXT NOT NULL, name TEXT NOT NULL, code TEXT NOT NULL,
      hod_name TEXT, status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS programs (
      id TEXT PRIMARY KEY, department_id TEXT NOT NULL, name TEXT NOT NULL, code TEXT NOT NULL,
      course_type TEXT DEFAULT 'UG', entry_type TEXT DEFAULT 'Regular', duration INTEGER DEFAULT 4,
      status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS academic_years (
      id TEXT PRIMARY KEY, label TEXT NOT NULL UNIQUE, start_year INTEGER NOT NULL,
      end_year INTEGER NOT NULL, status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS seat_matrix (
      id TEXT PRIMARY KEY, program_id TEXT NOT NULL, academic_year_id TEXT NOT NULL,
      intake INTEGER DEFAULT 0, supernumerary INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS seat_quotas (
      id TEXT PRIMARY KEY, seat_matrix_id TEXT NOT NULL, name TEXT NOT NULL, seats INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS applicants (
      id TEXT PRIMARY KEY, first_name TEXT NOT NULL, last_name TEXT NOT NULL,
      dob TEXT, gender TEXT, email TEXT, phone TEXT, address TEXT, category TEXT DEFAULT 'GEN',
      program_id TEXT, academic_year_id TEXT, quota_type TEXT, rank_score TEXT,
      allocation_status TEXT DEFAULT 'pending', fee_status TEXT DEFAULT 'pending',
      fee_amount REAL DEFAULT 0, fee_receipt TEXT, fee_paid_at TEXT,
      admission_number TEXT UNIQUE, allocated_at TEXT, confirmed_at TEXT, notes TEXT,
      created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY, applicant_id TEXT NOT NULL, name TEXT NOT NULL,
      type TEXT DEFAULT 'other', status TEXT DEFAULT 'pending', remarks TEXT,
      created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS sequences (
      key TEXT PRIMARY KEY, value INTEGER DEFAULT 0
    );
  `);

  save();
  return db;
}

// ─── Persist to file after every write ─────────────────────
function save() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(DB_FILE, Buffer.from(data));
}

// ─── Query helpers ─────────────────────────────────────────
function all(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

function get(sql, params = []) {
  return all(sql, params)[0] || null;
}

function run(sql, params = []) {
  db.run(sql, params);
  save();
}

// ─── ID & sequence helpers ──────────────────────────────────
function generateId(prefix) {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}

function nextSeq(key) {
  const row = get('SELECT value FROM sequences WHERE key = ?', [key]);
  const next = (row?.value ?? 0) + 1;
  run('INSERT INTO sequences (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, next]);
  return next;
}

function generateAdmissionNumber(applicant, program, academicYear, institution) {
  const year = academicYear?.start_year || new Date().getFullYear();
  const courseType = (program?.course_type || 'UG');
  const branch = (program?.code || 'GEN').replace(/\s+/g, '').toUpperCase().slice(0, 6);
  const inst = (institution?.code || 'INST').replace(/\s+/g, '').toUpperCase().slice(0, 6);
  const q = (applicant.quota_type || 'MGMT').toUpperCase();
  const key = `seq_${inst}_${year}_${courseType}_${branch}_${q}`;
  const seq = String(nextSeq(key)).padStart(4, '0');
  return `${inst}/${year}/${courseType}/${branch}/${q}/${seq}`;
}

module.exports = { initDb, generateId, generateAdmissionNumber, all, get, run };
