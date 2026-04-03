const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || './finance.db';
const absoluteDbPath = path.resolve(DB_PATH);

// Ensure the directory exists
const dbDir = path.dirname(absoluteDbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Connect to SQLite using better-sqlite3
const db = new Database(absoluteDbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Run schema.sql automatically on first connect
const schemaPath = path.join(__dirname, 'schema.sql');
if (fs.existsSync(schemaPath)) {
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  db.exec(schema);
}

module.exports = db;
