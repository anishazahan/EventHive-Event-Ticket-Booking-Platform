# EventHive — Event & Ticket Booking API

EventHive is a backend REST API for discovering community events, managing event capacity, and booking or cancelling tickets with real-time seat tracking. It is built with **Express 5**, **TypeScript** (strict mode), and **PostgreSQL** using native `pg` (`Pool`) and raw parameterized SQL queries—no ORMs involved.

---

## Live Links & Submission

- **Live API URL:** https://anisha-assignment.vercel.app/
- **GitHub Repository:** https://github.com/anishazahan/EventHive-Event-Ticket-Booking-Platform
- **Technical Interview Videos:**
  - **Centralized Error Handling:** https://drive.google.com/file/d/1PliKiL8dDLXbD_ITiXlB02T0hOQv0dDC/view?usp=sharing
  - **JWT Authentication Flow:** https://drive.google.com/file/d/1F4XY7j8SaaEjBkcYsGaUypZfocqGCqLm/view?usp=sharing

---

## Tech Stack

- **Runtime:** Node.js (22.x LTS)
- **Language:** TypeScript (`strict: true`)
- **Framework:** Express 5.x with CORS enabled
- **Database:** PostgreSQL (hosted on NeonDB) via `pg` (`Pool`) and parameterized queries (`$1, $2, ...`)
- **Auth & Security:** `bcrypt` password hashing and `jsonwebtoken` (JWT)
- **Validation:** `zod` request validation middleware
- **Build & Deploy:** `tsup` bundling, deployed on Vercel

---

## Project Structure

```text
├── README.md
├── package.json
├── tsconfig.json
├── tsup.config.ts
├── vercel.json
├── .env.example
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   ├── db.ts
    │   ├── env.ts
    │   └── initDb.ts
    ├── middleware/
    │   ├── auth.middleware.ts
    │   ├── error.middleware.ts
    │   └── validate.middleware.ts
    ├── types/
    │   └── express.ts
    ├── utils/
    │   ├── AppError.ts
    │   ├── jwt.ts
    │   └── sendResponse.ts
    └── modules/
        ├── auth/
        │   ├── auth.controller.ts
        │   ├── auth.interface.ts
        │   ├── auth.route.ts
        │   ├── auth.service.ts
        │   └── auth.validation.ts
        ├── event/
        │   ├── event.controller.ts
        │   ├── event.interface.ts
        │   ├── event.route.ts
        │   ├── event.service.ts
        │   └── event.validation.ts
        └── booking/
            ├── booking.controller.ts
            ├── booking.interface.ts
            ├── booking.route.ts
            ├── booking.service.ts
            └── booking.validation.ts
```

---

## Getting Started Locally

### 1. Clone & Install
```bash
git clone https://github.com/anishazahan/EventHive-Event-Ticket-Booking-Platform.git
cd EventHive-Event-Ticket-Booking-Platform
npm install
```

### 2. Environment Variables
Create a `.env` file in the root directory based on `.env.example`:

```env
PORT=5000
DATABASE_URL=postgresql://username:password@host:5432/database?sslmode=require
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

### 3. Run the Server
```bash
# Development mode
npm run dev

# Type-check and build for production
npm run typecheck
npm run build

# Start production build
npm start
```

Tables (`users`, `events`, and `bookings`) along with constraints and `updated_at` triggers are automatically verified and initialized on server startup.

---

## Database Schema Summary

- **`users`** — Stores user accounts (`id`, `name`, `email` unique, hashed `password`, `role`: `'attendee' | 'organizer'`, timestamps).
- **`events`** — Stores events created by organizers (`title`, `description`, `category`, `date`, `location`, `total_seats`, `available_seats`, `price`, `organizer_id`, timestamps) with `CHECK` constraints ensuring seats stay within valid bounds.
- **`bookings`** — Stores ticket reservations (`event_id`, `attendee_id`, `tickets_booked`, `total_price`, `status`: `'confirmed' | 'cancelled'`, timestamps) with `ON DELETE CASCADE` on `event_id` for cleanup of cancelled bookings.

---

## API Overview (10 Endpoints)

> Protected routes accept your token in the `Authorization` header as either `Authorization: Bearer <JWT_TOKEN>` or `Authorization: <JWT_TOKEN>`.

### Authentication

#### 1. Register User — `POST /api/v1/auth/signup`
- **Access:** Public
- **What it does:** Creates a new account (`role` defaults to `attendee` if omitted; accepts `attendee` or `organizer`), hashes the password with `bcrypt`, and returns user details without the password (`201`). Returns `409` if the email already exists.
- **Body:** `{ "name", "email", "password", "role?" }`

#### 2. Login User — `POST /api/v1/auth/login`
- **Access:** Public
- **What it does:** Verifies email and password and issues a signed JWT containing `{ id, role }` along with the user's profile (`200`). Returns `401` with a unified message if credentials are invalid.
- **Body:** `{ "email", "password" }`

---

### Events

#### 3. Create Event — `POST /api/v1/events`
- **Access:** Protected (`organizer` only)
- **What it does:** Creates a new event linked to the authenticated organizer (`req.user.id`) and sets `available_seats` equal to `total_seats` (`201`).
- **Body:** `{ "title", "description", "category", "date", "location", "total_seats", "price" }`

#### 4. Get All Events — `GET /api/v1/events`
- **Access:** Public
- **What it does:** Lists all events ordered newest first (`200`). Supports an optional `?search=` query parameter for case-insensitive partial matching (`ILIKE`) across `title` and `description`.

#### 5. Get Single Event — `GET /api/v1/events/:id`
- **Access:** Public
- **What it does:** Fetches full details for a single event along with its nested `organizer` info (`id`, `name`, `email`) (`200`). Returns `400` for an invalid ID or `404` if not found.

#### 6. Update Event — `PATCH /api/v1/events/:id`
- **Access:** Protected (owning `organizer` only)
- **What it does:** Dynamically updates only the provided fields (`200`). If `total_seats` changes, it recalculates `available_seats = new_total_seats - sold` inside a transaction and rejects with `400` if the new total is below already-confirmed seats.

#### 7. Delete Event — `DELETE /api/v1/events/:id`
- **Access:** Protected (owning `organizer` only)
- **What it does:** Deletes the event (`200`, `data: null`) only when no `confirmed` bookings exist, automatically cascading any remaining `cancelled` bookings. Returns `400` if active confirmed bookings exist.

---

### Bookings

#### 8. Book Event Tickets — `POST /api/v1/bookings`
- **Access:** Protected (`attendee` or `organizer`)
- **What it does:** Reserves tickets inside a transaction (`201`), calculates `total_price = tickets_booked * price`, and deducts `available_seats`. Blocks organizers from booking their own events (`403`), past events (`400`), or requests exceeding available seats (`400`).
- **Body:** `{ "event_id", "tickets_booked" }`

#### 9. Get User Bookings — `GET /api/v1/bookings`
- **Access:** Protected (authenticated user)
- **What it does:** Returns the logged-in user's booking history ordered newest first (`200`), with each booking embedding a concise `event` summary (`id`, `title`, `date`, `location`).

#### 10. Cancel Booking — `PATCH /api/v1/bookings/:id/cancel`
- **Access:** Protected (booking owner only)
- **What it does:** Marks a `confirmed` booking as `cancelled` before the event date and restores `tickets_booked` back to the event's `available_seats` (`200`). Returns `409` if already cancelled or `400` if the event has already started.

---

## Standard Response Format

- **Success:** `{ "success": true, "message": "...", "data": ... }`
- **Error:** `{ "success": false, "message": "...", "errors": [...] }` *(optional field list for validation failures)*
