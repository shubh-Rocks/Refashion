# Refashion

> Swap your style. Save the circle.

Refashion is a clothing reuse marketplace in which people can list pre-loved clothing, discover items, arrange swaps, and use points for item exchanges. The project combines a Next.js web app with an Express API, PostgreSQL data storage, Redis-backed sessions and OTPs, ImageKit uploads, and Socket.IO chat.

This repository is an active build. The README distinguishes working foundations from planned product scope: several screens and data models are present, while some marketplace flows and wallet operations are not yet wired end to end.

## Contents

- [What is in the project](#what-is-in-the-project)
- [Feature status](#feature-status)
- [Technology](#technology)
- [Architecture](#architecture)
- [Run locally](#run-locally)
- [Environment variables](#environment-variables)
- [Database and seed data](#database-and-seed-data)
- [Routes and pages](#routes-and-pages)
- [Planned product flow](#planned-product-flow)
- [Development commands](#development-commands)
- [Current limitations](#current-limitations)

## What is in the project

Refashion is designed as a peer-to-peer (C2C) clothing exchange platform. Members can create listings with photos, browse approved items, contact listing owners, and ultimately trade directly or redeem items with points. Administrators review listings, manage accounts, and process reports.

The current repository includes authentication and session infrastructure, listing submission and image upload flows, administrative moderation pages and API routes, and one-to-one conversations backed by REST and Socket.IO. The browse, item details, wallet, swap, and checkout experience is still being developed.

## Feature status

| Area | Present in this repository | Product scope / remaining work |
| --- | --- | --- |
| Authentication | Email and password registration/login, email OTP verification and resend, Google OAuth, role-aware sessions, login history, and rate limits on sensitive credential/OTP routes | Review production cookie, proxy, and OAuth settings before deployment; GitHub identity fields exist in the schema but a GitHub sign-in flow is not configured |
| Sessions and access | Express sessions stored in Redis; `USER` / `ADMIN` guards on API routes; frontend route proxy checks session and role | Session security and deployment topology need production review |
| Clothing listings | Validated listing form, ImageKit upload authorization and client upload flow, server-side listing creation, default `PENDING` status, admin approve/reject endpoints | Public approved-item catalog, item detail data, and listing management are not yet complete |
| Administration | Pending items, users, and reports screens; protected list and moderation APIs; block/unblock and resolve/dismiss operations | Dashboard metrics/audit trail are presentation components and are not backed by dedicated stats/audit APIs; some admin client routes need integration fixes |
| Chat | Conversation REST endpoints, membership checks, message history/read state, Socket.IO conversation rooms and message events | Connect seller messaging from item pages and verify/fix the live client/server event path before relying on real-time delivery |
| Points and payments | Wallet, top-up, transaction, webhook, and Razorpay schema/service/controller foundations; points UI components | Wallet and webhook routes are not mounted in `server.js`; top-up, ledger, redeem, and purchase flows are not available end to end |
| Swaps | Swap request/status and offered-item fields in the Prisma schema | Request, accept/reject, completion, and item reservation APIs/UI are not implemented |
| Reports | Admin report review APIs and screens; report schema | Member-facing report submission is not implemented |
| Notifications | Notification model and user relation | Notification API and delivery/read UI are not implemented |

## Technology

| Layer | Technologies |
| --- | --- |
| Web | Next.js 16, React 19, Tailwind CSS 4 |
| Client state and data | Zustand, TanStack Query, Axios |
| Forms and validation | React Hook Form, Zod |
| API | Node.js, Express 5, Prisma 7 |
| Database | PostgreSQL (configured for Neon-compatible connection strings) |
| Session, OTP, rate limits | Redis, `express-session`, `connect-redis`, `ioredis` |
| Realtime | Socket.IO |
| Listing images | ImageKit; browser-side compression dependency is available |
| Email | Nodemailer with Gmail OAuth2 configuration |
| Payments foundation | Razorpay integration code and webhook helpers (not currently mounted as API routes) |

## Architecture

```text
frontend/                       Next.js application
  src/app/                      Landing, authentication, user and admin routes
  src/components/               User, admin, chat and landing components
  src/hooks/                    TanStack Query hooks
  src/services/                 API client wrappers
  src/store/                    Zustand client state

backend/                        Express API and Socket.IO server
  server.js                     Middleware, route mounting and HTTP server
  src/routes/                   HTTP route definitions
  src/controller/               Request/response handling
  src/services/                 Business logic
  src/repository/               Prisma data access
  src/configs/                  Database, Redis, sessions, OAuth, Socket.IO
  prisma/                       Schema, migrations and seed script
```

The intended backend organization is routes → controllers → services → repositories. Prisma models include users, listings, swaps, wallets and transactions, reports, notifications, conversations/messages, and login history.

## Run locally

### Requirements

- Node.js 20 or newer
- npm
- PostgreSQL database
- Redis server
- ImageKit account for listing image uploads
- Gmail OAuth2 credentials for email OTP delivery
- Google OAuth credentials if Google sign-in is needed

### 1. Configure the backend

Create `backend/.env` (do not commit it) with the variables listed in [Environment variables](#environment-variables). The backend initializes Prisma and Redis from these settings.

```powershell
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run dev
```

The API listens on port `5000` by default. Check `http://localhost:5000/health` for the health response.

For local schema development, use `npx prisma migrate dev --name <migration-name>` instead of `migrate deploy` when creating a new migration.

### 2. Configure and run the frontend

Create `frontend/.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_URL=http://localhost:5000
```

Then run:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`. The frontend API client sends credentials so the browser can use the backend session cookie. Set `FRONTEND_URL=http://localhost:3000` in the backend environment for CORS and OAuth redirects.

## Environment variables

Set secrets only in local environment files or your deployment secret manager. Never commit credentials. Variable names reflect the current code; some integrations are optional unless their feature is being used.

### Backend (`backend/.env`)

| Variable | Required for | Example / notes |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL / Prisma | `postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require` |
| `REDIS_URL` | Sessions, OTP, and rate limiting | `redis://localhost:6379` |
| `SESSION_SECRET` | Session signing | Use a long, random secret |
| `PORT` | API server | Optional; defaults to `5000` |
| `NODE_ENV` | Cookie security behavior | Set to `production` in production |
| `FRONTEND_URL` | CORS and OAuth redirect | Local: `http://localhost:3000` |
| `GOOGLE_USER` | OTP email sender | Gmail account address |
| `GOOGLE_CLIENT_ID` | Gmail OAuth2 mail and Google sign-in | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Gmail OAuth2 mail and Google sign-in | Google OAuth client secret |
| `GOOGLE_REFRESH_TOKEN` | Gmail OAuth2 mail | OAuth refresh token for the sender account |
| `GOOGLE_CALLBACK_URL` | Google sign-in | Defaults to `http://localhost:5000/api/auth/google/callback` |
| `IMAGEKIT_PUBLIC_KEY` | ImageKit upload authorization | ImageKit public key |
| `IMAGEKIT_PRIVATE_KEY` | ImageKit upload authorization | Keep private; server only |
| `IMAGEKIT_URL_ENDPOINT` | ImageKit upload and URL validation | ImageKit URL endpoint |
| `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | Listing URL validation | Must match the ImageKit endpoint used by the frontend |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Payment integration foundation | Needed only when payment routes are completed and enabled |

### Frontend (`frontend/.env.local`)

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | HTTP API base URL | `http://localhost:5000/api` |
| `NEXT_PUBLIC_URL` | Socket.IO server URL | `http://localhost:5000` |

## Database and seed data

The Prisma schema is in `backend/prisma/schema.prisma`; migration history is under `backend/prisma/migrations`. The seed script creates sample members, listings, and reports. It includes test credentials, so use it only in a disposable development database:

```powershell
cd backend
npx prisma db seed
```

Seeded test account: `maya@test.com` / `password123`. The script also creates a blocked test account (`ryan@test.com` / `password123`). It deletes and recreates its sample records, including listings and reports, and should not be run against a database containing data you want to keep.

## Routes and pages

### Backend HTTP API

| Prefix | Current routes / purpose |
| --- | --- |
| `/health` | Basic process health response |
| `/api/auth` | Register, verify/resend OTP, login/logout, current session, Google OAuth start/callback |
| `/api/user` | Create a clothing listing |
| `/api/admin` | Admin-only pending listings, users, and reports; moderation actions |
| `/api/chat` | Authenticated conversation creation/listing, message history/send, and read state |
| `/api/imageKitUpload` | Authenticated ImageKit upload authorization |

Wallet and payment route modules exist in the backend source but are not currently mounted by `server.js`. The chat router currently exposes conversation creation at the misspelled path `/api/chat/converstaions`; the frontend service calls `/api/chat/conversations`, so conversation creation needs that route corrected to work through the current client.

### Frontend route groups

| Route group | Pages currently present |
| --- | --- |
| Public | `/`, `/login`, `/register`, `/verify-otp`, `/callback` |
| Member | `/user/dashboard`, `/user/home`, `/user/browse`, `/user/list-items`, `/user/item-details`, `/user/messages`, `/user/points`, `/user/cart`, `/user/wishlist`, `/user/notifications`, `/user/settings` |
| Admin | `/admin/dashboard`, `/admin/pendingItems`, `/admin/users`, `/admin/reports`, `/admin/settings` |

The browse, home, and item detail pages currently render placeholders. Several other routes have UI scaffolding without complete supporting APIs.

## Planned product flow

The intended member journey is:

```text
Register → verify email with OTP → sign in
  → create a listing and upload photos → wait for admin approval
  → browse approved clothing → view an item
  → message the owner or request a direct swap
  → complete a points redemption or swap
```

The intended platform capabilities include a searchable approved-item catalog, item detail pages, direct swap request lifecycle, a points wallet and transaction ledger, payment-backed point top-ups, product-related one-to-one chats, notifications, member-submitted reports, and an admin moderation workspace with operational metrics and an audit trail.

## Development commands

Run commands from the relevant package directory.

| Package | Command | Purpose |
| --- | --- | --- |
| `frontend` | `npm run dev` | Start Next.js development server |
| `frontend` | `npm run build` | Build the frontend for production |
| `frontend` | `npm run start` | Serve a production build |
| `frontend` | `npm run lint` | Run ESLint |
| `backend` | `npm run dev` | Start API with `tsx`/nodemon via `npx` |
| `backend` | `npm start` | Start API with Node |
| `backend` | `npx prisma generate` | Generate Prisma client |
| `backend` | `npx prisma migrate deploy` | Apply committed migrations |
| `backend` | `npx prisma db seed` | Insert development seed data |

There is no configured backend test suite yet; the current `npm test` script is a placeholder that exits with an error.

## Current limitations

- The main catalog, item details, swaps, redemption, cart, and checkout are not complete end-to-end flows.
- Wallet/payment implementations are not reachable through the running API until their routes are mounted and the client flow is connected.
- Admin dashboard summary and audit components do not currently have dedicated backend data sources.
- The listing creation controller calls the service but does not await its result before returning success; verify persisted listing behavior while completing the flow.
- The Socket.IO server/client path needs integration fixes before real-time chat can be considered complete. REST chat paths also need the conversation creation route spelling aligned.
- A few client service URLs and response expectations may need alignment with backend endpoints as features are integrated.
- The Dockerfile is a backend-only starting point and currently exposes/runs a port and entry point that do not match `server.js`; it should be corrected before using it as a deployment recipe.

These notes describe the source in this repository and should be updated as incomplete areas become functional.
