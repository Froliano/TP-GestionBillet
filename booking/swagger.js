module.exports = {
  openapi: "3.0.3",
  info: {
    title: "Booking Service",
    version: "1.0.0",
    description:
      "Gère la réservation complète en appelant Identity, Inventory et Payment. " +
      "Si le paiement échoue, la place réservée est libérée. " +
      "Statuts : pending, confirmed, payment_failed, canceled.",
  },
  servers: [{ url: "http://localhost:4000", description: "Local" }],
  tags: [{ name: "Bookings" }, { name: "Health" }],
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Sonde de santé du service",
        responses: {
          200: {
            description: "Service opérationnel",
            content: {
              "application/json": { example: { status: "ok", service: "booking" } },
            },
          },
        },
      },
    },
    "/bookings": {
      post: {
        tags: ["Bookings"],
        summary: "Créer une réservation complète",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BookingRequest" },
              examples: {
                succes: {
                  summary: "Réservation qui réussit",
                  value: { userId: 1, eventId: 1, amount: 100 },
                },
                paiementRefuse: {
                  summary: "Paiement refusé (amount > 500) → place libérée",
                  value: { userId: 1, eventId: 1, amount: 999 },
                },
                utilisateurInconnu: {
                  summary: "Utilisateur inexistant",
                  value: { userId: 999, eventId: 1 },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: "Réservation confirmée",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Booking" } },
            },
          },
          402: { description: "Paiement refusé (status payment_failed, place libérée)" },
          404: { description: "Utilisateur ou événement introuvable (status canceled)" },
          409: { description: "Plus de place disponible (status canceled)" },
          502: { description: "Un service dépendant est indisponible (status canceled)" },
          401: { description: "Token manquant ou invalide" },
        },
      },
      get: {
        tags: ["Bookings"],
        summary: "Lister les réservations",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Liste des réservations",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/Booking" } },
              },
            },
          },
        },
      },
    },
    "/bookings/{id}": {
      get: {
        tags: ["Bookings"],
        summary: "Consulter une réservation",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: {
          200: {
            description: "Réservation trouvée",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Booking" } },
            },
          },
          404: { description: "Réservation introuvable" },
        },
      },
    },
  },
  components: {
    schemas: {
      BookingRequest: {
        type: "object",
        required: ["userId", "eventId"],
        properties: {
          userId: { type: "integer", example: 1 },
          eventId: { type: "integer", example: 1 },
          amount: {
            type: "number",
            example: 100,
            description: "Optionnel (défaut 50). > 500 → paiement refusé.",
          },
        },
      },
      Booking: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          userId: { type: "integer" },
          eventId: { type: "integer" },
          holdId: { type: "string", nullable: true },
          paymentId: { type: "string", nullable: true },
          status: {
            type: "string",
            enum: ["pending", "confirmed", "payment_failed", "canceled"],
          },
          createdAt: { type: "string", format: "date-time" },
        },
      },
    },
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        description: "Token client. Requis sur /bookings si CLIENT_TOKEN est défini.",
      },
    },
  },
};
