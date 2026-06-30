const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const DB_PATH = process.env.DB_PATH || path.join(__dirname, "booking.db");

const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS bookings (
    id         TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL,
    event_id   INTEGER NOT NULL,
    hold_id    TEXT,
    payment_id TEXT,
    status     TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

module.exports = db;
