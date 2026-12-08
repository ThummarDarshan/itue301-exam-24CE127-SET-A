# પહોંચ (Pahonch) — Courier Booking & Tracking

**Every Parcel. Every Destination.**

ITUE301 Set A courier booking and tracking project built with React (Vite), Express, MongoDB, and Mongoose.

## Features

- Customer registration and login with bcrypt password hashing and one-hour JWTs.
- Parcel booking with live and server-calculated charges, tracking IDs, and customer parcel history.
- Role-specific navigation and protected customer, agent, and admin dashboards.
- Sequential parcel status updates, owner-only cancellation, and hub status management.
- A 60-second `node-cache` hub cache with `X-Cache` headers and cache invalidation.
- A shared Node.js `EventEmitter` that starts a simulated notification after parcel booking without delaying the response.

## Project layout

```text
frontend/  React app, pages, components, and Vite config
backend/   Express server, routes, controllers, models, middleware, events, seed scripts
.env.example
README.md
```

## Setup and run

1. Start MongoDB locally or create an Atlas database.
2. Copy `.env.example` to `backend/.env`, then set `MONGO_URI` and a private `JWT_SECRET`. Do not commit `.env`.
3. Seed four example hubs (including a non-operational hub):

   ```bash
   cd backend
   npm install
   npm run seed
   ```

4. Start the API in a second terminal:

   ```bash
   cd backend
   npm start
   ```

5. Copy `.env.example` to `frontend/.env` (or create it with `VITE_API_URL=http://localhost:5000`), then start the frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

The agent seeding script is optional: run `node seed/seedAgent.js` from `backend/` after setting up the environment. It creates demo accounts; change or remove those credentials before using a shared deployment.

### Demo login credentials

Run the agent seeding script above to create or reset these local demo accounts:

| Role | Email / ID | Password |
| --- | --- | --- |
| Customer | `customer@swiftparcel.com` | `Customer@123` |
| Delivery Agent | `agent@swiftparcel.com` | `Agent@123` |
| Admin | `admin@swiftparcel.com` | `Admin@123` |

## Frontend routes

| Path | Page | Access |
| --- | --- | --- |
| `/` | Login / registration | Public |
| `/book` | BookParcelPage | Customer, Admin |
| `/my-parcels` | MyParcelsPage | Customer, Admin |
| `/agent` | AgentPanel (lazy-loaded) | Agent |
| `/admin` | Admin operations panel | Admin |

## API endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/v1/auth/register` | Public | Register a customer; submitted roles are ignored |
| POST | `/api/v1/auth/login` | Public | Verify password and issue a one-hour JWT |
| GET | `/api/v1/auth/me` | Authenticated | Verify the saved token and return the user's current safe profile |
| GET | `/api/v1/hubs` | Public | List hubs; cached for 60 seconds |
| POST | `/api/v1/hubs` | Admin | Create a hub and invalidate the cached list |
| PATCH | `/api/v1/hubs/:id` | Admin | Change hub operational status and invalidate cache |
| POST | `/api/v1/parcels` | Customer, Admin | Book a parcel and emit `parcel-booked` |
| GET | `/api/v1/parcels/my` | Customer, Admin | List the logged-in user's parcels |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner (Customer or Admin) | Cancel an owned parcel only while booked |
| PATCH | `/api/v1/parcels/:id/status` | Agent, Admin | Advance a parcel by one status |

The parcel charge is `round((₹50 + ₹20 × weightKg) × expressMultiplier)`, where the multiplier is `1.5` for express and `1` for standard. Parcel weights must be from 0.1 kg through 30 kg.

## Richardson Maturity Model

The API reaches **Level 2**: it exposes resource URLs, uses HTTP verbs for operations, and returns semantic status codes. It does not implement Level 3 HATEOAS links.

## Performance evidence

### AgentPanel bundle comparison

Built with Vite 5.4.21. The comparison build used a static AgentPanel import; the submitted build uses `React.lazy()` and `Suspense`.

| Build | Main JavaScript (kB) | AgentPanel separate chunk (kB) |
| --- | ---: | ---: |
| Before lazy loading (comparison build) | 184.26 | — |
| After lazy loading (submitted build) | 181.71 | 3.76 |

### Hub cache response times

Record six `GET /api/v1/hubs` timings in Postman with the `X-Cache` header. The first MISS and HIT values below are the single samples documented in the original project README; the remaining entries need new runtime measurements before final submission.

| Request | X-Cache | Response time (ms) |
| --- | --- | ---: |
| MISS 1 | MISS | 9.43 (previously recorded) |
| MISS 2 | MISS | Pending runtime capture |
| MISS 3 | MISS | Pending runtime capture |
| **MISS average** |  | **Pending** |
| HIT 1 | HIT | 1.48 (previously recorded) |
| HIT 2 | HIT | Pending runtime capture |
| HIT 3 | HIT | Pending runtime capture |
| **HIT average** |  | **Pending** |

The cache should reduce repeat-read latency because HIT responses are served from process memory instead of querying MongoDB; report the measured difference after collecting all six timings.

### Scaling analysis

With three backend instances, each `node-cache` holds a separate copy, so hub changes can leave stale results on other instances; use shared Redis with shared invalidation. Each in-process EventEmitter only reaches listeners in its own instance, and events can be lost on restart; publish notifications through a shared durable queue such as RabbitMQ or Redis Streams. Keeping the API stateless lets any instance serve the next request, while shared infrastructure holds cross-instance cache and work state.

## Final evidence to capture for the exam report

The source and README are prepared, but these runtime artifacts still need to be captured and placed in the Set A PDF:

- MyParcels page showing ParcelCards, status badges, and the filter.
- Postman booking response (201) and a 400 or 409 error response.
- Build output with the separate AgentPanel chunk and DevTools Network under Slow 3G showing it loads on `/agent`.
- Postman `X-Cache: MISS` and `X-Cache: HIT` headers, with the six timings above.
- Console output showing the POST request log before `[NOTIFY] done`.
- MongoDB Compass or Atlas showing a saved Parcel document.
