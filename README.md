# Payments Backend (NestJS + PostgreSQL)

A small but complete backend for handling authentication, customers, orders, payments, webhooks, and transaction history.

## Tech Stack

- NestJS (TypeScript)
- PostgreSQL + TypeORM
- JWT authentication
- Bcrypt password hashing
- Axios (via `@nestjs/axios`) for webhooks
- `class-validator` / `class-transformer`
- `@nestjs/throttler` for rate limiting

## Running Locally (without Docker)

```bash
npm install
npm run start:local / npm run start:docker
npm run stop

```

Create a `.env` file in the project root if you want to override defaults:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5433
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=payments_db
JWT_SECRET=supersecret
WEBHOOK_TARGET_URL=http://localhost:4000/webhook
```

Make sure you have a PostgreSQL instance running that matches the DB settings above.

## Running with Docker

```bash
docker-compose up --build
```

This will start:

- `db`: PostgreSQL 14
- `app`: NestJS API on port `3000`

The app connects to the `db` service using the environment variables set in `docker-compose.yml`.

## API Overview

### Auth

- `POST /auth/register` — Register with `email`, `password`
- `POST /auth/login` — Login and receive a JWT

Include `Authorization: Bearer <token>` on all other endpoints.

### Customers

- `POST /customers` — Create customer (`name`, `email`, `phone`)
- `GET /customers` — List customers
- `GET /customers/:id` — Get customer by id

### Orders

- `POST /orders` — Create order for a customer
  - Body: `{ amount, currency, customerId }`
- `GET /orders/:id` — Get order with payments

### Payments

- `POST /payments/charge` — Charge an order
  - Body: `{ orderId }`
  - Simulates success/failure randomly, runs a very basic fraud check, updates order status.
- `GET /payments/:id` — Get payment by id

### Webhooks

After every payment, a webhook is attempted to `WEBHOOK_TARGET_URL` with payload:

```json
{
  "event": "payment_success" | "payment_failed",
  "data": {
    "payment_id": number,
    "order_id": number,
    "amount": number,
    "status": "PENDING" | "PAID" | "FAILED"
  }
}
```

Delivery is logged in `WebhookLog` and retried up to 3 times. Fields tracked:

- `attempts`
- `lastError`
- `delivered`

### Transactions

- `GET /transactions/:customerId` — Returns orders and payments for a customer.

Example shape:

```json
{
  "customer": { "id": 1, "name": "Alice", "email": "alice@example.com" },
  "orders": [
    {
      "id": 10,
      "amount": 199.99,
      "currency": "USD",
      "status": "PAID",
      "createdAt": "...",
      "payments": [
        {
          "id": 25,
          "amount": 199.99,
          "status": "PAID",
          "transactionId": "...",
          "createdAt": "..."
        }
      ]
    }
  ]
}
```

## Rate Limiting

Global rate limiting is enabled via `ThrottlerModule` (default: 10 requests / 60 seconds per IP). You can tune this in `AppModule`.

## Tests

Run unit tests with:

```bash
npm test
```

There is a sample spec for `AuthService` in `src/auth/auth.service.spec.ts` to illustrate Nest testing patterns with mocked dependencies.
