const express = require("express");
const db = require("./db");

const router = express.Router();

router.get("/", (req, res) => {
  const users = db.prepare("SELECT id, name FROM users").all();
  res.json(users);
});

router.get("/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "id invalide" });
  }

  const user = db.prepare("SELECT id, name FROM users WHERE id = ?").get(id);

  if (!user) {
    return res.status(404).json({ error: "Utilisateur introuvable" });
  }

  res.json(user);
});

module.exports = router;
