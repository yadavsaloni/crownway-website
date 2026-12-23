const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const dbPath = path.resolve(process.cwd(), process.env.DB_PATH || './data/crownway.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

function ensureColumn(tableName, columnName, columnDef) {
  const cols = db.prepare(`PRAGMA table_info(${tableName})`).all();
  if (!cols.some((c) => c.name === columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef};`);
  }
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      company_name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      hero_badge TEXT NOT NULL,
      hero_title TEXT NOT NULL,
      hero_subtitle TEXT NOT NULL,
      about_title TEXT NOT NULL,
      about_summary TEXT NOT NULL,
      about_description TEXT NOT NULL,
      mission_text TEXT NOT NULL,
      vision_text TEXT NOT NULL,
      license_number TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL,
      whatsapp TEXT NOT NULL,
      email TEXT NOT NULL,
      address TEXT NOT NULL,
      office_hours TEXT NOT NULL,
      map_url TEXT NOT NULL DEFAULT '',
      stats_json TEXT NOT NULL,
      countries_json TEXT NOT NULL,
      process_steps_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'Briefcase',
      short_desc TEXT NOT NULL,
      full_desc TEXT NOT NULL,
      about_extra TEXT NOT NULL DEFAULT '',
      features_json TEXT NOT NULL DEFAULT '[]',
      requirements_json TEXT NOT NULL DEFAULT '[]',
      faqs_json TEXT NOT NULL DEFAULT '[]',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      country TEXT NOT NULL,
      category TEXT NOT NULL,
      company_sector TEXT NOT NULL DEFAULT '',
      salary_range TEXT NOT NULL,
      benefits TEXT NOT NULL DEFAULT '',
      requirements TEXT NOT NULL DEFAULT '',
      openings_count INTEGER NOT NULL DEFAULT 1,
      interview_date TEXT NOT NULL DEFAULT '',
      interview_mode TEXT NOT NULL DEFAULT 'Walk-in / Client Interview',
      interview_location TEXT NOT NULL DEFAULT '',
      poster_url TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER REFERENCES jobs(id) ON DELETE SET NULL,
      candidate_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      passport_status TEXT NOT NULL DEFAULT 'Valid',
      experience_years TEXT NOT NULL DEFAULT '',
      current_location TEXT NOT NULL DEFAULT '',
      cv_path TEXT NOT NULL DEFAULT '',
      cv_original_name TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      service_type TEXT NOT NULL,
      enquiry_source TEXT NOT NULL DEFAULT 'contact',
      country_interest TEXT NOT NULL DEFAULT '',
      custom_country TEXT NOT NULL DEFAULT '',
      job_interest TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS tracking_cases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      serial_number TEXT NOT NULL UNIQUE,
      service_type TEXT NOT NULL,
      sub_category TEXT NOT NULL DEFAULT '',
      applicant_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT '',
      custom_details_json TEXT NOT NULL DEFAULT '{}',
      attachment_path TEXT NOT NULL DEFAULT '',
      attachment_original_name TEXT NOT NULL DEFAULT '',
      current_stage TEXT NOT NULL,
      stage_step INTEGER NOT NULL DEFAULT 1,
      status_note TEXT NOT NULL DEFAULT '',
      document_path TEXT NOT NULL DEFAULT '',
      document_original_name TEXT NOT NULL DEFAULT '',
      is_download_ready INTEGER NOT NULL DEFAULT 0,
      timeline_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS company_documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      doc_type TEXT NOT NULL,
      registration_number TEXT NOT NULL DEFAULT '',
      issued_by TEXT NOT NULL DEFAULT '',
      file_path TEXT NOT NULL DEFAULT '',
      file_original_name TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS otp_verifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      case_id INTEGER NOT NULL REFERENCES tracking_cases(id) ON DELETE CASCADE,
      otp_hash TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author_name TEXT NOT NULL,
      role_or_country TEXT NOT NULL,
      quote TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      is_active INTEGER NOT NULL DEFAULT 1
    );
  `);

  // Safe migration for existing databases
  ensureColumn('enquiries', 'enquiry_source', "TEXT NOT NULL DEFAULT 'contact'");
  ensureColumn('enquiries', 'custom_country', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('enquiries', 'job_interest', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('tracking_cases', 'sub_category', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('tracking_cases', 'custom_details_json', "TEXT NOT NULL DEFAULT '{}'");
  ensureColumn('tracking_cases', 'attachment_path', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('tracking_cases', 'attachment_original_name', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('services', 'about_extra', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('services', 'requirements_json', "TEXT NOT NULL DEFAULT '[]'");
  ensureColumn('services', 'faqs_json', "TEXT NOT NULL DEFAULT '[]'");
}

module.exports = { db, initSchema };
