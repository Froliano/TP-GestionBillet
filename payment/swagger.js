module.exports = {
  openapi: "3.0.3",
  info: {
    title: "Payment Service",
    version: "1.0.0",
    description:
      "Traite une demande de paiement. Règle métier : le paiement est refusé " +
      "au-delà d'un montant maximal (MAX_AMOUNT, 500 par défaut). " +
      "Un refus reste une réponse HTTP 200 : c'est le champ `status` qui dit " +
      "si le paiement est accepté ou refusé.",
  },
  servers: [{ url: "http://localhost:4003", description: "Local" }],
  tags: [{ name: "Payments" }, { name: "Health" }],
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
                example: { status: "ok", service: "payment" },
              },
            },
          },
        },
      },
    },
    "/payments": {
      post: {
        tags: ["Payments"],
        summary: "Traiter une demande de paiement",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/PaymentRequest" },
              examples: {
                accepte: {
                  summary: "Sera accepté (montant <= 500)",
                  value: { userId: 1, amount: 100 },
                },
                refuse: {
                  summary: "Sera refusé (montant > 500)",
                  value: { userId: 1, amount: 999 },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description:
              "Demande traitée. `status` vaut 'accepted' ou 'refused'.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/PaymentResponse" },
                examples: {
                  accepte: {
                    value: { id: "uuid", status: "accepted", amount: 100 },
                  },
                  refuse: {
                    value: { id: "uuid", status: "refused", amount: 999 },
                  },
                },
              },
            },
          },
          400: {
            description: "Requête invalide (userId ou amount manquant/incorrect)",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
                example: { error: "Request error" },
              },
            },
          },
        },
      },
    },
    "/payments/{id}": {
      get: {
        tags: ["Payments"],
        summary: "Consulter une tentative de paiement",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          200: {
            description: "Paiement trouvé",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Payment" },
              },
            },
          },
          404: {
            description: "Paiement introuvable",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
                example: { error: "Paiement introuvable" },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      PaymentRequest: {
        type: "object",
        required: ["userId", "amount"],
        properties: {
          userId: { type: "integer", example: 1 },
          amount: { type: "number", example: 100 },
        },
      },
      PaymentResponse: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          status: { type: "string", enum: ["accepted", "refused"] },
          amount: { type: "number" },
        },
      },
      Payment: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          userId: { type: "integer" },
          amount: { type: "number" },
          status: { type: "string", enum: ["accepted", "refused"] },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      Error: {
        type: "object",
        properties: { error: { type: "string" } },
      },
    },
  },
};
