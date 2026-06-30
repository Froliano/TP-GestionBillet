const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const DB_PATH = process.env.DB_PATH || path.join(__dirname, "inventory.db");

const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS events (
    id              INTEGER PRIMARY KEY,
    name            TEXT NOT NULL,
    total_seats     INTEGER NOT NULL,
    available_seats INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS holds (
    id         TEXT PRIMARY KEY,
    event_id   INTEGER NOT NULL,
    status     TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

const count = db.prepare("SELECT COUNT(*) AS n FROM events").get().n;
if (count === 0) {
  const events = [
    { id: 1, name: "World de lol", seats: 100 },
    { id: 2, name: "concert Calogéro", seats: 50 },
    { id: 3, name: "cours de C++", seats: 2 },
  ];
  for (const e of events) {
    db.prepare(
      "INSERT INTO events (id, name, total_seats, available_seats) VALUES (?, ?, ?, ?)"
    ).run(e.id, e.name, e.seats, e.seats);
  }
}

module.exports = db;
