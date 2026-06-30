const express = require("express");
const crypto = require("node:crypto");
const db = require("./db");

const router = express.Router();

const MAX_AMOUNT = Number(process.env.MAX_AMOUNT) || 500;

router.post("/", (req, res) => {
  const { userId, amount } = req.body || {};

  if (!Number.isInteger(userId) || typeof amount !== "number" || amount <= 0) {
    return res.status(400).json({
      error: "Request error",
    });
  }

  const status = amount > MAX_AMOUNT ? "refused" : "accepted";

  const payment = {
    id: crypto.randomUUID(),
    user_id: userId,
    amount,
    status,
    created_at: new Date().toISOString(),
  };

  db.prepare(
    `INSERT INTO payments (id, user_id, amount, status, created_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(payment.id, payment.user_id, payment.amount, payment.status, payment.created_at);

  res.json({ id: payment.id, status: payment.status, amount: payment.amount });
});

router.get("/:id", (req, res) => {
  const payment = db
    .prepare("SELECT id, user_id AS userId, amount, status, created_at AS createdAt FROM payments WHERE id = ?")
    .get(req.params.id);

  if (!payment) {
    return res.status(404).json({ error: "Paiement introuvable" });
  }

  res.json(payment);
});

module.exports = router;
