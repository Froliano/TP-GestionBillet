const express = require("express");
const swaggerUi = require("swagger-ui-express");
const bookingsRouter = require("./bookings");
const requireToken = require("./auth");
const openapiSpec = require("./swagger");

const app = express();

app.use(express.json());

app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapiSpec));

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "booking" });
});

app.use("/bookings", requireToken, bookingsRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Route introuvable" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Erreur interne" });
});

module.exports = app;
