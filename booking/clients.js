const axios = require("axios");

const IDENTITY_URL = process.env.IDENTITY_URL || "http://localhost:4001";
const INVENTORY_URL = process.env.INVENTORY_URL || "http://localhost:4002";
const PAYMENT_URL = process.env.PAYMENT_URL || "http://localhost:4003";
const TIMEOUT = Number(process.env.HTTP_TIMEOUT_MS) || 3000;

async function getUser(userId) {
  const res = await axios.get(`${IDENTITY_URL}/users/${userId}`, { timeout: TIMEOUT });
  return res.data;
}

async function reserveSeat(eventId) {
  const res = await axios.post(`${INVENTORY_URL}/events/${eventId}/reserve`, {}, { timeout: TIMEOUT });
  return res.data;
}

async function confirmHold(holdId) {
  const res = await axios.post(`${INVENTORY_URL}/holds/${holdId}/confirm`, {}, { timeout: TIMEOUT });
  return res.data;
}

async function releaseHold(holdId) {
  const res = await axios.post(`${INVENTORY_URL}/holds/${holdId}/release`, {}, { timeout: TIMEOUT });
  return res.data;
}

async function pay(userId, amount) {
  const res = await axios.post(`${PAYMENT_URL}/payments`, { userId, amount }, { timeout: TIMEOUT });
  return res.data;
}

module.exports = { getUser, reserveSeat, confirmHold, releaseHold, pay };
