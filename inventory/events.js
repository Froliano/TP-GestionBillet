const express = require("express");
const crypto = require("node:crypto");
const db = require("./db");

const router = express.Router();

router.get("/", (req, res) => {
  const events = db
    .prepare(
      "SELECT id, name, total_seats AS totalSeats, available_seats AS availableSeats FROM events"
    )
    .all();
  res.json(events);
});

router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "id invalide" });
  }

  const event = db
    .prepare(
      "SELECT id, name, total_seats AS totalSeats, available_seats AS availableSeats FROM events WHERE id = ?"
    )
    .get(id);

  if (!event) {
    return res.status(404).json({ error: "Événement introuvable" });
  }
  res.json(event);
});

router.post("/:id/reserve", (req, res) => {
  const eventId = Number(req.params.id);
  if (!Number.isInteger(eventId)) {
    return res.status(400).json({ error: "id invalide" });
  }

  const event = db
    .prepare("SELECT id, available_seats AS availableSeats FROM events WHERE id = ?")
    .get(eventId);

  if (!event) {
    return res.status(404).json({ error: "Événement introuvable" });
  }
  if (event.availableSeats <= 0) {
    return res.status(409).json({ error: "Plus de place disponible" });
  }

  db.prepare(
    "UPDATE events SET available_seats = available_seats - 1 WHERE id = ?"
  ).run(eventId);

  const holdId = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  db.prepare(
    "INSERT INTO holds (id, event_id, status, created_at) VALUES (?, ?, ?, ?)"
  ).run(holdId, eventId, "held", createdAt);

  res.status(201).json({
    holdId,
    eventId,
    status: "held",
    availableSeats: event.availableSeats - 1,
  });
});

module.exports = router;
