# Notification Hub — Real-Time Logistics Monitoring

A full-stack, real-time notification system for monitoring delivery events across multiple warehouses. Built with **Clean Architecture**, **SOLID principles**, **Repository pattern**, and **Dependency Injection**.

---

## Quick Start

```bash
cp .env.example .env
docker compose up --build
```

Open **http://localhost:3000** in your browser.

**Demo credentials:** `admin@example.com` / `password123`

JWT secret and runtime URLs are configured from the root `.env` file.

---

## Architecture Overview

```
                     Client -----> Next.js Web :3000
                    |                |
                    |                +----> SQLite (WAL)
                    |
                    +---- WebSocket -> WS Server :3002
                          |
                          +---- internal broadcast from API
```

### Services

| Service | Port | Technology | Responsibility |
|---------|------|------------|----------------|
| **Web** | 3000 | Next.js | REST API, SSR UI, business logic |
| **WS Server** | 3002 | Bun native WS | Real-time broadcasting, channel subscriptions |

### Clean Architecture Layers

```
src/
├── domain/              # Enterprise business rules
│   ├── entities/        # Notification, Channel, User
│   └── repositories/    # Repository interfaces (contracts)
├── application/         # Application business rules
│   ├── dtos.ts          # Zod validation schemas
│   └── services/        # NotificationService, ChannelService, AuthService
├── infrastructure/      # Frameworks & drivers
│   ├── database/        # SQLite connection, migrations, seeds
│   ├── repositories/    # Concrete repository implementations
│   └── container.ts     # IoC / Dependency Injection container
├── lib/                 # Shared utilities (auth, API responses, helpers)
├── hooks/               # React hooks (useWebSocket)
├── contexts/            # React contexts (AuthContext)
├── components/          # UI components
└── app/                 # Next.js App Router pages & API routes
```

**Dependency Rule:** Dependencies point inward. Domain has zero external dependencies. Infrastructure depends on domain interfaces through **Dependency Inversion**.

### SOLID Principles Applied

- **Single Responsibility:** Each service, repository, and component has a single, focused purpose.
- **Open/Closed:** New channels and priorities can be added without modifying existing code.
- **Liskov Substitution:** Repository interfaces can be swapped (e.g., SQLite for PostgreSQL) without breaking consumers.
- **Interface Segregation:** Separate repository interfaces for Notification, Channel, and User.
- **Dependency Inversion:** Services depend on abstractions (interfaces), not concrete implementations. The DI container wires implementations at boot time.

---

## Database Schema (SQLite + WAL)

```sql
CREATE TABLE users (
  id            TEXT PRIMARY KEY,
  username      TEXT NOT NULL UNIQUE,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL
);

CREATE TABLE channels (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at  TEXT NOT NULL
);

CREATE TABLE notifications (
  id          TEXT PRIMARY KEY,
  channel_id  TEXT NOT NULL REFERENCES channels(id),
  title       TEXT NOT NULL,
  message     TEXT NOT NULL,
  priority    TEXT NOT NULL CHECK (priority IN ('low','medium','high','critical')),
  created_at  TEXT NOT NULL
);

-- Indexes for query performance
CREATE INDEX idx_notifications_channel_id ON notifications(channel_id);
CREATE INDEX idx_notifications_priority ON notifications(priority);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX idx_notifications_channel_priority ON notifications(channel_id, priority);
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/notifications` | Create notification (channel, title, message, priority) |
| `GET` | `/api/notifications` | List notifications with filters (channel, priority, date range, limit/offset) |
| `GET` | `/api/channels` | List channels with notification count |
| `POST` | `/api/channels` | Create a new channel by name |
| `POST` | `/api/auth/login` | Authenticate user, returns JWT |
| `POST` | `/api/auth/register` | Create new account, returns JWT |

All responses follow a consistent envelope: `{ success: boolean, data?: T, error?: string, meta?: {} }`

---

## WebSocket Protocol

**Connection:** `ws://localhost:3002/ws`

**Client messages:**

```json
{ "type": "subscribe", "channel": "warehouse-north" }
{ "type": "unsubscribe", "channel": "warehouse-north" }
{ "type": "subscribe_all" }
```

**Server messages:**

```json
{ "type": "connected", "clientId": "uuid" }
{ "type": "subscribed", "channel": "warehouse-north" }
{ "type": "notification", "data": { ...notification } }
```

Features: automatic reconnection with exponential backoff, channel re-subscription on reconnect, connection status indicator.

---

## Key Design Decisions

1. **SQLite with WAL mode:** Chosen for simplicity and zero-config deployment. WAL mode enables concurrent reads while writing, with `busy_timeout` for contention handling.

2. **Bun-native WebSocket server as separate service:** Decouples real-time concerns from API logic. The API broadcasts to the WS server via internal HTTP, keeping the architecture simple and independently scalable.

3. **JWT authentication with `jose`:** Stateless auth, no session storage needed. Tokens set both in localStorage (for API calls) and as HTTP cookies (for Next.js middleware route protection).

4. **Zod for validation at the boundary:** Every API input is validated with Zod schemas at the route level. No validation logic leaks into domain or application layers.

5. **Framer Motion for UI animations:** Smooth, physics-based transitions for notifications arriving in real time, page transitions, and modal interactions.

---

## Trade-offs & Improvements

Given more time, I would:

- **Add unit and integration tests** for services and repositories.
- **Implement authentication on WebSocket connections** (pass JWT on connect, validate server-side).
- **Add pagination controls in the UI** — the API already supports `limit`/`offset` params, but the UI currently loads the latest 50 notifications without navigation controls.
- **Implement horizontal scaling** with Redis pub/sub for WS server coordination across instances.
- **Add structured logging** (Winston/Pino) with correlation IDs.
- **Implement database connection pooling** via `better-sqlite3-pool` if needed under high load.
- **Add health check to the web service** — the WS server already exposes `GET /health`, but the web service and `docker-compose.yml` healthcheck probes are pending.
- **CI/CD pipeline** with automated testing and Docker image publishing.

---

## AI Usage Note

GitHub Copilot (Claude) was used to assist in scaffolding the project structure, generating boilerplate code, and writing documentation. All code was reviewed, understood, and adjusted to ensure architectural coherence, correctness, and alignment with the challenge requirements.
