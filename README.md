# Plateforme de réservation

Projet en microservices (Node.js / Express) pour réserver des places à des événements.

## Les services

- **Identity** (port 4001) : les utilisateurs
- **Inventory** (port 4002) : les événements et les places
- **Payment** (port 4003) : le paiement
- **Booking** (port 4000) : gère la réservation complète en appelant les autres services

Seul Booking est accessible depuis l'extérieur. Les trois autres ne sont joignables
que par Booking, sur le réseau interne Docker.

## Lancer le projet

```
docker compose up --build
```

Étapes de la réservation :
1. vérifier que l'utilisateur existe
2. réserver une place
3. demander le paiement
4. si accepté : confirmer la place ; si refusé : libérer la place

Statuts possibles : `pending`, `confirmed`, `payment_failed`, `canceled`.

## Documentation des routes

Chaque service expose sa doc sur `/docs` (ex : http://localhost:4000/docs).
