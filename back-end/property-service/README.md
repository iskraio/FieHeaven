# Property service

Stores FieHeaven's property listings and their photos. Runs on port **8082** and registers with Eureka as `property-service`.

## Run it

You need Java 21, the Postgres container from `back-end/docker-compose.yml`, and `eureka-server`.

1. Set the database password (the same value as `POSTGRES_PASSWORD`). In PowerShell: `$env:DB_PASSWORD = "your-password"`
2. Make sure `user-service/keys/public.pem` exists. It checks login tokens. If it is somewhere else: `$env:JWT_PUBLIC_KEY = "file:C:/path/to/public.pem"`
3. From this folder, run `./mvnw spring-boot:run`

To add six sample homes to an empty table, first set `$env:SPRING_PROFILES_ACTIVE = "dev"`.

Run the tests with `./mvnw test`. They use an in-memory database, so Docker is not needed.

## Endpoints

Send the login token with every request except opening a photo: `Authorization: Bearer <token>`

| Request | Who can use it | What it does |
|---|---|---|
| `GET /api/properties` | Active subscription | Available homes, newest first |
| `GET /api/properties/{id}` | The owner, or active subscription | One home |
| `GET /api/properties/mine` | Any logged-in user | Your own homes |
| `POST /api/properties` | Active subscription | List a home |
| `PUT /api/properties/{id}` | The owner | Edit a home (send all fields) |
| `POST /api/properties/images` | Any logged-in user | Upload photos |
| `GET /uploads/{file}` | Everyone | Open a photo |

Optional filters for `GET /api/properties`: `area`, `propertyType`, `minPrice`, `maxPrice`, `bedrooms`, `page` (starts at 0) and `size` (up to 50). The homes are in `content` and the page numbers are in `page`.

### Listing a home

1. Upload the photos as form data, with every file in a field called `images`. The answer is `{ "images": ["/uploads/....jpg"] }`.
2. Send those addresses with the details. The first photo is the cover.

```json
{
  "title": "The Ayeduase Executive Court",
  "description": "Tiled 2-bedroom flat with a water tank.",
  "price": 1850,
  "pricePer": "month",
  "propertyType": "Apartment",
  "bedrooms": 2,
  "bathrooms": 2,
  "ghanaPostGps": "AK-039-5028",
  "area": "Ayeduase",
  "latitude": 6.6713,
  "longitude": -1.5596,
  "images": ["/uploads/1.jpg", "/uploads/2.jpg", "/uploads/3.jpg", "/uploads/4.jpg"]
}
```

The answer adds `id`, `ownerId`, `status` and `createdAt`. Ids are text (UUIDs), not numbers. Photo addresses start at this service, so locally the full address is `http://localhost:8082/uploads/...`.

Errors look like `{ "message": "You can only edit your own homes." }`.

## Subscription check

`subscription.check-enabled` in `application.yml` is `false` for now, so **every logged-in user counts as subscribed**. This lets you work on properties without running subscription-service.

To use the real check, start `subscription-service` and set `$env:SUBSCRIPTION_CHECK_ENABLED = "true"` before starting this service. It then asks `GET /api/subscriptions/me` whether the user is subscribed. If subscription-service cannot be reached, browsing and publishing answer 503. Turn the check on for everyone once the whole team runs subscription-service.

## For the team to confirm

- `status` is `available` or `rented`. `Pended` is not used because its meaning is not decided.
- Nothing changes a home to `rented` yet. That belongs to the rental work.
- `pricePer` (`month` or `year`) and the limit of 10 photos come from the front-end form.
- `createdAt` is an extra field, used to show the newest homes first.
