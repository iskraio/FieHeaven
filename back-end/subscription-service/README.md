# Subscription service

Stores who has paid for FieHeaven: **GHS 20 for 30 days**. Runs on port **8083** and registers with Eureka as `subscription-service`.

## Run it

You need Java 21, the Postgres container from `back-end/docker-compose.yml`, and `eureka-server`.

1. Set the database password (the same value as `POSTGRES_PASSWORD`). In PowerShell: `$env:DB_PASSWORD = "your-password"`
2. Make sure `user-service/keys/public.pem` exists. It checks login tokens. If it is somewhere else: `$env:JWT_PUBLIC_KEY = "file:C:/path/to/public.pem"`
3. To test subscribing without real money: `$env:PAYMENT_SIMULATED = "true"`
4. From this folder, run `./mvnw spring-boot:run`

If it says `subscription_db` does not exist, your Postgres data is older than `postgres-init/init.sql`. Create it once: `docker exec fiehaven-postgres createdb -U postgres subscription_db`

Run the tests with `./mvnw test`. They use an in-memory database, so Docker is not needed.

## Endpoints

Send the login token with every request: `Authorization: Bearer <token>`. No request needs a body.

| Request | What it does |
|---|---|
| `GET /api/subscriptions/me` | Shows whether you are subscribed, and until when |
| `POST /api/subscriptions` | Starts a payment, or returns the one you have not paid yet |
| `POST /api/subscriptions/{paymentReference}/confirm` | Pretends the payment succeeded (simulated payments only) |

`GET /api/subscriptions/me` answers:

```json
{ "active": true, "expiresAt": "2027-01-29T10:15:00", "price": 20.00, "durationDays": 30 }
```

`expiresAt` is `null` for someone who never paid. The two `POST` requests answer with `id`, `amount`, `status`, `paymentReference`, `startDate` and `expiresAt`. The dates are `null` until the payment is confirmed.

Errors look like `{ "message": "Payment not found." }`.

## Rules

- A subscription is active while the time now is before `expiresAt`.
- Renewing early adds 30 days to the current end date. Renewing after it ended starts from today.
- Confirming the same payment twice does not add more days.
- `status` is `pending`, `active` or `expired`. An hourly job marks finished ones as `expired`, but access depends only on the date.

## Payments are simulated

The payment provider is not chosen yet. `payment.simulated` is `false` by default, and then `confirm` answers 404. **Never set it to `true` where real users can reach the service**, because anyone could subscribe for free.

When a provider is chosen, replace `confirm` with a check that comes from the provider, not from the user's browser. Before activating, check the reference, the amount and the currency.
