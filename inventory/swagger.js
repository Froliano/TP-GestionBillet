module.exports = {
  openapi: "3.0.3",
  info: {
    title: "Inventory Service",
    version: "1.0.0",
    description:
      "Gestion des événements et des places : consultation, réservation " +
      "d'une place, confirmation et libération.",
  },
  servers: [{ url: "http://localhost:4002", description: "Local" }],
  tags: [{ name: "Events" }, { name: "Holds" }, { name: "Health" }],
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
                example: { status: "ok", service: "inventory" },
              },
            },
          },
        },
      },
    },
    "/events": {
      get: {
        tags: ["Events"],
        summary: "Lister les événements disponibles",
        responses: {
          200: {
            description: "Liste des événements",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Event" },
                },
                example: [
                  { id: 1, name: "Concert Rock", totalSeats: 100, availableSeats: 100 },
                  { id: 3, name: "Spectacle", totalSeats: 2, availableSeats: 2 },
                ],
              },
            },
          },
        },
      },
    },
    "/events/{id}": {
      get: {
        tags: ["Events"],
        summary: "Consulter un événement",
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 },
        ],
        responses: {
          200: {
            description: "Événement trouvé",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Event" } },
            },
          },
          404: {
            description: "Événement introuvable",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
                example: { error: "Événement introuvable" },
              },
            },
          },
        },
      },
    },
    "/events/{id}/reserve": {
      post: {
        tags: ["Events"],
        summary: "Réserver une place",
        description:
          "Enlève une place et crée un hold au statut 'held'. " +
          "Renvoie le holdId pour confirmer ou libérer ensuite.",
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer" }, example: 1 },
        ],
        responses: {
          201: {
            description: "Place réservée temporairement",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Hold" },
                example: {
                  holdId: "uuid",
                  eventId: 1,
                  status: "held",
                  availableSeats: 99,
                },
              },
            },
          },
          404: {
            description: "Événement introuvable",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          409: {
            description: "Plus de place disponible",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
                example: { error: "Plus de place disponible" },
              },
            },
          },
        },
      },
    },
    "/holds/{holdId}/confirm": {
      post: {
        tags: ["Holds"],
        summary: "Confirmer définitivement une réservation",
        parameters: [
          { name: "holdId", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: {
          200: {
            description: "Réservation confirmée",
            content: {
              "application/json": {
                example: { holdId: "uuid", status: "confirmed" },
              },
            },
          },
          404: {
            description: "Réservation introuvable",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          409: {
            description: "Réservation non confirmable (déjà libérée)",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
    },
    "/holds/{holdId}/release": {
      post: {
        tags: ["Holds"],
        summary: "Libérer une place réservée",
        description:
          "Remet la place disponible et marque le hold 'released'. " +
          "Un hold déjà libéré ne rend pas la place une deuxième fois.",
        parameters: [
          { name: "holdId", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: {
          200: {
            description: "Place libérée",
            content: {
              "application/json": {
                example: { holdId: "uuid", status: "released" },
              },
            },
          },
          404: {
            description: "Réservation introuvable",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          409: {
            description: "Réservation déjà confirmée, libération impossible",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      Event: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Concert Rock" },
          totalSeats: { type: "integer", example: 100 },
          availableSeats: { type: "integer", example: 100 },
        },
      },
      Hold: {
        type: "object",
        properties: {
          holdId: { type: "string", format: "uuid" },
          eventId: { type: "integer" },
          status: { type: "string", enum: ["held", "confirmed", "released"] },
          availableSeats: { type: "integer" },
        },
      },
      Error: {
        type: "object",
        properties: { error: { type: "string" } },
      },
    },
  },
};
