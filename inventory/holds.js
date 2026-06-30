const express = require("express");
const db = require("./db");

const router = express.Router();

router.post("/:holdId/confirm", (req, res) => {
  const hold = db
    .prepare("SELECT id, status FROM holds WHERE id = ?")
    .get(req.params.holdId);

  if (!hold) {
    return res.status(404).json({ error: "Réservation introuvable" });
  }
  if (hold.status === "confirmed") {
    return res.json({ holdId: hold.id, status: "confirmed" });
  }
  if (hold.status !== "held") {
    return res
      .status(409)
      .json({ error: `Réservation non confirmable (statut: ${hold.status})` });
  }

  db.prepare("UPDATE holds SET status = 'confirmed' WHERE id = ?").run(hold.id);
  return res.json({ holdId: hold.id, status: "confirmed" });
});

router.post("/:holdId/release", (req, res) => {
  const hold = db
    .prepare("SELECT id, event_id AS eventId, status FROM holds WHERE id = ?")
    .get(req.params.holdId);

  if (!hold) {
    return res.status(404).json({ error: "Réservation introuvable" });
  }
  if (hold.status === "released") {
    return res.json({ holdId: hold.id, status: "released" });
  }
  if (hold.status === "confirmed") {
    return res
      .status(409)
      .json({ error: "Réservation déjà confirmée, libération impossible" });
  }

  db.prepare("UPDATE holds SET status = 'released' WHERE id = ?").run(hold.id);
  db.prepare(
    "UPDATE events SET available_seats = available_seats + 1 WHERE id = ?"
  ).run(hold.eventId);

  return res.json({ holdId: hold.id, status: "released" });
});

module.exports = router;
