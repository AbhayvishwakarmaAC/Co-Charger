# Co-Charger — Organized MVP

React + Vite frontend, Node/Express backend, MySQL, Leaflet/OpenStreetMap and Razorpay test payments.

## Setup

1. Run `backend/schema.sql` in MySQL Workbench. **Do not run it over an existing database without backing it up.**
2. In `backend`, copy `.env.example` to `.env`; set DB credentials, a strong JWT_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD. Razorpay test keys are optional until testing payments.
3. `cd backend && npm install && npm run seed:admin && npm run dev`
4. In a separate terminal: `cd frontend && npm install && npm run dev`.
5. Open http://localhost:5173. Login with the seeded admin credentials.

## Map and editing

- On Add Charger, click **Detect my location** (requires browser permission and localhost/HTTPS) or click the map to select the exact charger position. Enter/confirm the street address.
- On My Chargers, click **Edit charger & location**. Save changes; the charger returns to **PENDING** and must be approved by an admin.
- Public map results only expose rounded coordinates. Exact owner contact/address are returned only to a customer with a PAID booking.
- Location permission is optional. No automatic location capture occurs without user interaction.

## Payment caveats

- Razorpay is in test mode with test keys. Owner payouts are recorded but NOT transferred automatically.
- Before production: add payment webhooks, refunds, payment reconciliation, atomic booking slot locks, rate limits, robust validation, HTTPS and secure session handling.
- A new admin can only be created by an existing authenticated admin. The first admin is seeded with `npm run seed:admin`.

## Project structure

- `backend/controllers`: auth, charger, booking, payment, admin handlers
- `backend/routes`: Express routers
- `backend/middleware`: JWT authentication and admin authorization
- `backend/config`: MySQL and Razorpay configuration
- `frontend/src/App.jsx`: app shell, shared state and page composition
- `frontend/src/pages`: home, authentication, admin, booking, owner and info screens; `AddCharger.jsx` contains the add/edit form
- `frontend/src/components`: shared site header and interactive charger map
- `frontend/src/services`: backend URL and alert helpers

This is a learning MVP, not a production-ready payment marketplace.
