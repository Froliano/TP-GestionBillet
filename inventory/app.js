const express = require("express");
const swaggerUi = require("swagger-ui-express");
const eventsRouter = require("./events");
const holdsRouter = require("./holds");
const openapiSpec = require("./swagger");

const app = express();

app.use(express.json());

app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapiSpec));

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "inventory" });
});

app.use("/events", eventsRouter);
app.use("/holds", holdsRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Route introuvable" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Erreur interne" });
});

module.exports = app;
