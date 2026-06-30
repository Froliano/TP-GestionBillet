const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const DB_PATH = process.env.DB_PATH || path.join(__dirname, "identity.db");

const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id   INTEGER PRIMARY KEY,
    name TEXT NOT NULL
  );
`);

const count = db.prepare("SELECT COUNT(*) AS n FROM users").get().n;
if (count === 0) {
  const users = [
    { id: 1, name: "Alice" },
    { id: 2, name: "Bob" },
    { id: 3, name: "Charlie" },
  ];
  for (const u of users) {
    db.prepare("INSERT INTO users (id, name) VALUES (?, ?)").run(u.id, u.name);
  }
}

module.exports = db;
