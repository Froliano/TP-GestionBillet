const express = require("express");
const crypto = require("node:crypto");
const db = require("./db");
const clients = require("./clients");

const router = express.Router();

function insertBooking(b) {
  db.prepare(
    "INSERT INTO bookings (id, user_id, event_id, hold_id, payment_id, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(b.id, b.userId, b.eventId, b.holdId, b.paymentId, b.status, b.createdAt);
}

function updateBooking(b) {
  db.prepare(
    "UPDATE bookings SET hold_id = ?, payment_id = ?, status = ? WHERE id = ?"
  ).run(b.holdId, b.paymentId, b.status, b.id);
}

async function release(holdId) {
  try {
    await clients.releaseHold(holdId);
  } catch (err) {
    console.log("Erreur lors de la libération de la place");
  }
}

router.post("/", async (req, res) => {
  const { userId, eventId } = req.body || {};
  const amount = req.body.amount || 50;

  if (!Number.isInteger(userId) || !Number.isInteger(eventId)) {
    return res.status(400).json({ error: "userId et eventId sont requis" });
  }

  const booking = {
    id: crypto.randomUUID(),
    userId,
    eventId,
    holdId: null,
    paymentId: null,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  insertBooking(booking);

  try {
    await clients.getUser(userId);
  } catch (err) {
    booking.status = "canceled";
    updateBooking(booking);
    if (err.response && err.response.status === 404) {
      booking.error = "Utilisateur introuvable";
      return res.status(404).json(booking);
    }
    booking.error = "Service Identity indisponible";
    return res.status(502).json(booking);
  }

  let hold;
  try {
    hold = await clients.reserveSeat(eventId);
  } catch (err) {
    booking.status = "canceled";
    updateBooking(booking);
    if (err.response && err.response.status === 409) {
      booking.error = "Plus de place disponible";
      return res.status(409).json(booking);
    }
    if (err.response && err.response.status === 404) {
      booking.error = "Événement introuvable";
      return res.status(404).json(booking);
    }
    booking.error = "Service Inventory indisponible";
    return res.status(502).json(booking);
  }
  booking.holdId = hold.holdId;
  updateBooking(booking);

  let payment;
  try {
    payment = await clients.pay(userId, amount);
  } catch (err) {
    await release(booking.holdId);
    booking.status = "canceled";
    updateBooking(booking);
    booking.error = "Service Payment indisponible";
    return res.status(502).json(booking);
  }
  booking.paymentId = payment.id;

  if (payment.status === "refused") {
    await release(booking.holdId);
    booking.status = "payment_failed";
    updateBooking(booking);
    booking.error = "Paiement refusé";
    return res.status(402).json(booking);
  }

  try {
    await clients.confirmHold(booking.holdId);
  } catch (err) {
    await release(booking.holdId);
    booking.status = "canceled";
    updateBooking(booking);
    booking.error = "Confirmation impossible";
    return res.status(502).json(booking);
  }

  booking.status = "confirmed";
  updateBooking(booking);
  return res.status(201).json(booking);
});

router.get("/:id", (req, res) => {
  const booking = db
    .prepare(
      "SELECT id, user_id AS userId, event_id AS eventId, hold_id AS holdId, payment_id AS paymentId, status, created_at AS createdAt FROM bookings WHERE id = ?"
    )
    .get(req.params.id);

  if (!booking) {
    return res.status(404).json({ error: "Réservation introuvable" });
  }
  res.json(booking);
});

router.get("/", (req, res) => {
  const bookings = db
    .prepare(
      "SELECT id, user_id AS userId, event_id AS eventId, hold_id AS holdId, payment_id AS paymentId, status, created_at AS createdAt FROM bookings ORDER BY created_at DESC"
    )
    .all();
  res.json(bookings);
});

module.exports = router;
