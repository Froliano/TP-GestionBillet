const express = require("express");
const swaggerUi = require("swagger-ui-express");
const usersRouter = require("./users");
const openapiSpec = require("./swagger");

const app = express();

app.use(express.json());

app.get("/openapi.json", (req, res) => res.json(openapiSpec));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapiSpec));

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "identity" });
});

app.use("/users", usersRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Route introuvable" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Erreur interne" });
});

module.exports = app;
