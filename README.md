# SwiftParcel — Courier Booking & Tracking System

Full-stack courier booking, live charge estimation, parcel tracking, and agent operations portal built with **React (Vite)**, **Node.js**, **Express.js**, and **MongoDB** for the **ITUE301 Advanced Web Development Frameworks** practical examination.

---

## Features

- **Authentication & Authorization:** Customer registration/login, bcrypt password hashing, JWT authentication, role-based access (`customer` / `agent`), and React Context (`AuthContext`).
- **Book Parcel:** Operational hub selection, live charge estimation during render (`Standard` and `Express`), server-side charge calculation, and unique tracking ID generation.
- **My Parcels:** Reusable `ParcelCard` component, colored status badges, `EXPRESS` badge, status filter dropdown, and instant local UI update after booking cancellation.
- **Agent Panel:** Lazy-loaded with `React.lazy()` and `Suspense`, allows agents to advance parcel status (`booked -> in-transit -> out-for-delivery -> delivered`) and toggle hub operational status.
- **Performance & Async Processing:**
  - `node-cache` on `GET /api/v1/hubs` (60s TTL, `X-Cache: HIT/MISS`, cache invalidation on hub updates).
  - Custom Node.js `EventEmitter` handling `parcel-booked` notifications asynchronously without blocking the HTTP response.

---

## Technology Stack

- **Frontend:** React.js, Vite, React Router DOM, Context API, Fetch API, CSS3
- **Backend:** Node.js, Express.js, Mongoose, MongoDB
- **Libraries:** `jsonwebtoken`, `bcrypt`, `node-cache`, `dotenv`, `cors`, `mongoose`

---

## Project Structure

```text
swiftparcel/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── .env.example
├── backend/
│   ├── config/
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── events/
│   ├── listeners/
│   ├── utils/
│   ├── seed/
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── .gitignore
└── README.md
```

---

## Installation & Setup

### 1. MongoDB Configuration
- Ensure MongoDB is running locally (e.g., `mongodb://127.0.0.1:27017/swiftparcel`) or configure a MongoDB Atlas connection string.
- Copy `backend/.env.example` to `backend/.env` and set:
  ```env
  PORT=5000
  MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
  JWT_SECRET=your_secret_key
  ```

### 2. Backend Run Instructions
```bash
cd backend
npm install
npm run seed
node seed/seedAgent.js
npm run dev
```

### Test Login Credentials

Run `node seed/seedAgent.js` inside `backend/` to seed all three role accounts:

| Role | Email (ID) | Password | Access |
| :--- | :--- | :--- | :--- |
| **Customer** | `customer@swiftparcel.com` | `Customer@123` | Book parcels, view/filter/cancel own parcels (or register a new customer) |
| **Delivery Agent** | `agent@swiftparcel.com` | `Agent@123` | View parcels, update parcel status, manage hubs (`/agent`) |
| **Admin** | `admin@swiftparcel.com` | `Admin@123` | Full hub & parcel operations (`/admin` and `/agent`) |

### 3. Frontend Run Instructions
Copy `frontend/.env.example` to `frontend/.env`, then:
```bash
cd frontend
npm install
npm run dev
```

---

## API Documentation

Base URL: `http://localhost:5000`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a new customer |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/v1/hubs` | Public / Auth | Fetch hubs (cached with `node-cache`, returns `X-Cache` header) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle hub operational status and invalidate cache |
| `POST` | `/api/v1/parcels` | Customer | Book a new parcel, calculate charge server-side, emit `parcel-booked` |
| `GET` | `/api/v1/parcels/my` | Customer | Get logged-in customer's parcels (supports status filter) |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Customer (Owner) | Cancel a parcel if status is `booked` |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advance parcel status sequentially |

---

## Richardson Maturity Model Explanation

- **Level 0 (The Swamp of POX):** Single URI and single HTTP method (usually `POST`) used for all operations.
- **Level 1 (Resources):** Distinct URIs for separate resources (`/api/v1/hubs`, `/api/v1/parcels`), rather than one endpoint.
- **Level 2 (HTTP Verbs & Status Codes):** Proper HTTP methods (`GET`, `POST`, `PATCH`) paired with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `500`). **SwiftParcel implements Level 2 REST.**
- **Level 3 (HATEOAS):** Responses include hypermedia links guiding clients on the next valid state transitions.

---

## Performance Measurements

### Bundle Size Measurement Table

Measured using `npm run build` (`vite v5.4.21`):

| Chunk / Asset | Uncompressed Size | Gzipped Size | Notes |
| :--- | :--- | :--- | :--- |
| Main Bundle (`index--bxNJQDM.js`) | `180.88 kB` | `58.45 kB` | React, Router, AuthContext, Customer pages |
| Lazy AgentPanel Chunk (`AgentPanel-BWLw0N2i.js`) | `3.67 kB` | `1.33 kB` | Code-split via `React.lazy()` & `Suspense` |
| CSS Bundle (`index-Yq59Xegj.css`) | `7.00 kB` | `2.03 kB` | Global light-theme styles |

### Cache Response-Time Measurement Table (`GET /api/v1/hubs`)

Measured against local Express + MongoDB (`127.0.0.1:27017`):

| Request Type | `X-Cache` Header | Response Time (ms) | Notes |
| :--- | :--- | :--- | :--- |
| First Request (Cold) | `MISS` | `9.43 ms` | Fetched from MongoDB and stored in `node-cache` (60s TTL) |
| Subsequent Request (Warm) | `HIT` | `1.48 ms` | Served directly from `node-cache` (~6.4× faster) |
| After Hub Update (`PATCH /api/v1/hubs/:id`) | `MISS` | `2.35 ms` | Cache invalidated via `hubCache.del('hubs:all')` |

### Scaling Analysis

1. **Database Indexing:** The compound index `{ customerId: 1, createdAt: -1 }` on `Parcel` allows MongoDB to serve `GET /api/v1/parcels/my` with an indexed range scan sorted newest-first without in-memory sorting as parcel volume grows.
2. **Caching Strategy:** `node-cache` reduced `GET /api/v1/hubs` latency from `9.43 ms` (`MISS`) to `1.48 ms` (`HIT`). For multi-instance horizontal scaling behind a load balancer, replace `node-cache` with a shared **Redis** cache so invalidation (`PATCH /api/v1/hubs/:id`) stays consistent across all server instances.
3. **Asynchronous Event Processing:** Emitting `parcel-booked` via `ParcelEventEmitter` keeps `POST /api/v1/parcels` fast (`9.87 ms`) while the 2-second notification runs in the background. At production scale, this can be upgraded to a persistent message queue (e.g., **BullMQ / Redis** or **RabbitMQ**) for retries and durability across restarts.
4. **Frontend Code Splitting:** Lazy-loading `AgentPanel` (`3.67 kB`) ensures regular customers never download agent-only UI code on initial page load.
