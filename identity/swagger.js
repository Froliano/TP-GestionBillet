module.exports = {
  openapi: "3.0.3",
  info: {
    title: "Identity Service",
    version: "1.0.0",
    description:
      "Consultation et vérification des utilisateurs de la plateforme de réservation.",
  },
  servers: [{ url: "http://localhost:4001", description: "Local" }],
  tags: [{ name: "Users" }, { name: "Health" }],
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Sonde de santé du service",
        responses: {
          200: {
            description: "Service opérationnel",
            content: {
              "application/json": {
                example: { status: "ok", service: "identity" },
              },
            },
          },
        },
      },
    },
    "/users": {
      get: {
        tags: ["Users"],
        summary: "Lister tous les utilisateurs",
        responses: {
          200: {
            description: "Liste des utilisateurs",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/User" },
                },
                example: [
                  { id: 1, name: "Alice" },
                  { id: 2, name: "Bob" },
                  { id: 3, name: "Charlie" },
                ],
              },
            },
          },
        },
      },
    },
    "/users/{id}": {
      get: {
        tags: ["Users"],
        summary: "Consulter un utilisateur par son identifiant",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
            example: 1,
          },
        ],
        responses: {
          200: {
            description: "Utilisateur trouvé",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/User" },
                example: { id: 1, name: "Alice" },
              },
            },
          },
          400: {
            description: "Identifiant invalide",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
                example: { error: "id invalide" },
              },
            },
          },
          404: {
            description: "Utilisateur introuvable",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
                example: { error: "Utilisateur introuvable" },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      User: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Alice" },
        },
      },
      Error: {
        type: "object",
        properties: { error: { type: "string" } },
      },
    },
  },
};
