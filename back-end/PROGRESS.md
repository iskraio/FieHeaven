# Back-end progress: properties and subscriptions

Last updated: 30 December 2026. Branch: `feature/subscription-service`, which also contains everything in `feature/property-service`.

## Where things stand

| Part | Port | State |
|---|---|---|
| `property-service` | 8082 | Working: list, edit, browse and filter homes, upload photos |
| `subscription-service` | 8083 | Working, with simulated payments |
| Rentals, bookmarks, reports, notifications | - | No back end yet |

Each service has a README with its endpoints and how to run it.

## What was done

**Property service**
- Users can list and edit their own homes. The owner always comes from the login token.
- A home needs 4 to 10 PNG or JPG photos and a map pin.
- Browsing and publishing need an active subscription. Owners can still see and edit their own homes after it ends.

**Subscription service**
- GHS 20 for 30 days. Users start a payment, then confirm it.
- Property service asks it whether a user is subscribed.

**Tested:** the automated tests pass (19 for properties, 12 for subscriptions). The full flow also worked with a real login and PostgreSQL: browsing was refused, the user subscribed, then browsing was allowed.

## Decisions made

- Payments are simulated. No real payment provider is planned for now.
- Renewing early adds 30 days to the current end date.
- `subscriptionExpiresAt` in the `users` table is mock data only. The real date comes from `GET /api/subscriptions/me`.

## Settings that are off by default

| Setting | Service | Turn it on to |
|---|---|---|
| `PAYMENT_SIMULATED=true` | subscription-service | Let users confirm a payment without paying |
| `SUBSCRIPTION_CHECK_ENABLED=true` | property-service | Allow only subscribed users to browse and publish |

Turn both on together. With only the check on, nobody can finish subscribing.

## Where to pick up

**For the project lead**
1. Merge this branch. Expect a conflict in user-service's `UserService.java`, because `main` has its own version of the same fix. Keep the one in `main`.
2. Let the front end call the services: add a gateway, or allow cross-origin requests (CORS) in each service. Browsers block the calls until then.
3. Make login tokens last longer. `expiration: 120000` in user-service is 2 minutes; `3600000` is 1 hour.
4. Turn on the subscription check when everyone runs subscription-service.
5. Build notifications, including `subscription_expiring_soon`.

**For the front end**
1. Subscribe page: `POST /api/subscriptions`, then `POST /api/subscriptions/{paymentReference}/confirm`.
2. Show the subscription status from `GET /api/subscriptions/me`.
3. Replace the sample homes with the property endpoints.

**Next back-end work**
- Rentals: `rental_db` exists, but no service uses it. Nothing changes a home to `rented` yet.
- Decide first: the status names for rejected and timed-out rentals, whether a home can have several pending requests, and what happens when the tenant's phone number has no account.

## Common problem

If `subscription_db` does not exist, your Postgres data is older than `init.sql`. Create it once:

`docker exec fiehaven-postgres createdb -U postgres subscription_db`
