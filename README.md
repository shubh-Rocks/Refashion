# Refashion

> Swap your style. Save the circle.

Refashion is a clothing reuse marketplace. Members can submit pre-loved clothing, browse approved items, report listings, and use account features such as chat and points. Administrators moderate listings, users, and reports.

## Contents

- [Project status](#project-status)
- [Technology](#technology)
- [Architecture](#architecture)
- [Feature flows](#feature-flows)
- [Repository map](#repository-map)
- [Database model](#database-model)
- [Routes and pages](#routes-and-pages)
- [Local setup](#local-setup)
- [Environment variables](#environment-variables)
- [Database commands and seed data](#database-commands-and-seed-data)
- [How to contribute](#how-to-contribute)
- [Known limitations](#known-limitations)

## Project status

- This repository is an active build. UI pages, API foundations, and complete user flows coexist.
- Working flows include email/password registration, OTP verification, Google OAuth, profile updates, listing submission, listing moderation, user administration, report submission and review, and REST chat foundations.
- Some member pages and product flows are placeholders or incomplete. See [Known limitations](#known-limitations).

## Technology

| Area | Technology | Role in this project |
| --- | --- | --- |
| Web app | Next.js 16, React 19 | App Router pages, layouts, and UI |
| Styling | Tailwind CSS 4 | Utility based component styling |
| Client requests | Axios | Calls the Express API and sends session credentials |
| Server state | TanStack Query | Fetching, caching, mutations, and invalidation |
| Client state | Zustand | Auth state and admin filters/pagination |
| Forms | React Hook Form, Zod | Form state and input validation |
| API | Node.js, Express 5 | REST endpoints and HTTP middleware |
| Data access | Prisma 7, PostgreSQL | Schema, migrations, and database queries |
| Sessions and OTP | Redis, express-session, connect-redis, ioredis | Server sessions, OTP storage, and rate limit support |
| Authentication | Passport, passport-google-oauth20, bcryptjs | Google OAuth and password hashing |
| Realtime | Socket.IO | Conversation room and message event foundations |
| Images | ImageKit | Listing and profile photo uploads |
| Email | Nodemailer | Email OTP delivery using Gmail OAuth2 settings |
| Payments | Razorpay | Wallet top-up and webhook foundations |

## Architecture

```mermaid
flowchart LR
  Browser[Next.js / React browser] -->|Axios + session cookie| API[Express API]
  Browser -->|Image upload with signed auth| ImageKit[ImageKit]
  Browser <-->|Socket.IO| API
  API --> Controller[Controllers]
  Controller --> Service[Services]
  Service --> Repository[Repositories]
  Repository --> Prisma[Prisma]
  Prisma --> Postgres[(PostgreSQL)]
  API --> Redis[(Redis sessions / OTP / limits)]
  API --> Email[Nodemailer / Gmail OAuth2]
  API --> Razorpay[Razorpay]
```

### Request handling

- Frontend pages and components call service modules under `frontend/src/services`.
- Hooks under `frontend/src/hooks` use TanStack Query for API reads and mutations.
- Express routes validate input and apply authentication/role middleware.
- Controllers translate HTTP requests into service calls and responses.
- Services implement application rules.
- Repositories use Prisma to read and write PostgreSQL data.

## Feature flows

### Registration and login

```mermaid
sequenceDiagram
  actor Member
  participant Web as Next.js
  participant API as Express
  participant Redis
  participant Mail as Nodemailer
  participant DB as PostgreSQL
  Member->>Web: Register with email and password
  Web->>API: POST /api/auth/register
  API->>DB: Create user with hashed password
  API->>Redis: Store OTP
  API->>Mail: Send verification email
  Member->>Web: Submit OTP
  Web->>API: POST /api/auth/verify-otp
  API->>Redis: Verify and consume OTP
  API->>DB: Mark user verified
  API-->>Web: User and session cookie
```

- Login checks password and account state, then stores user session data in Redis-backed Express session.
- Google OAuth starts at `/api/auth/google` and returns through `/api/auth/google/callback`.
- Frontend `AuthProvider` loads session state; `proxy.js` and protected layouts handle route access.

### Listing submission and moderation

```mermaid
flowchart TD
  Member[Member fills listing form] --> Validate[Frontend Zod validation]
  Validate --> Auth[Request upload authorization]
  Auth --> Upload[Upload photos to ImageKit]
  Upload --> Create[POST /api/user/list-item]
  Create --> Pending[(Item status: PENDING)]
  Pending --> Review[Admin reviews pending items]
  Review -->|Approve| Approved[(APPROVED)]
  Review -->|Reject| Rejected[(REJECTED + reason)]
  Approved --> Feed[Approved items feed and item detail]
```

- Listing photo processing uses browser image compression and ImageKit upload authorization.
- Admin listing operations are under `/api/admin/items`.
- Approved item browse/detail endpoints are under `/api/user/items/feed` and `/api/user/items/feed/:id`.

### Report a listing and admin review

```mermaid
sequenceDiagram
  actor Member
  participant Web as Item detail page
  participant API as Express
  participant DB as PostgreSQL
  actor Admin
  Member->>Web: Open Report and enter reason/details
  Web->>API: POST /api/user/reports { itemId, reason, description }
  API->>DB: Create Report linked to member and item
  Admin->>API: GET /api/admin/reports with filters
  API->>DB: Return report, reporter, and item details
  Admin->>API: PATCH /api/admin/reports/:id/resolve or /dismiss
  API->>DB: Update report status
```

### Profile photo

- Settings page asks the API for ImageKit upload authorization.
- Browser uploads the selected photo directly to ImageKit.
- Frontend sends ImageKit's returned URL to `PATCH /api/user/change/user-details` as `avatar`.
- Backend stores the URL in `User.avatar` and returns the updated profile.

### Chat

- REST routes list conversations, retrieve messages, send messages, and mark messages read.
- Conversation membership is checked before message access.
- Socket.IO server attaches the same session middleware and exposes conversation room events.
- Client socket setup is in `frontend/src/lib/socket.js`.

### Points and payments

- Prisma includes wallet, top-up, transaction, and webhook event models.
- Backend wallet routes expose points, top-up order creation, and top-up verification.
- Razorpay webhook route is mounted at `/api/webhooks/razorpay`.
- Frontend includes wallet service/hook and payment UI foundations.
- Marketplace redemption and purchase flows are not complete end to end.

## Repository map

```text
.
├── README.md
├── frontend/
│   ├── src/app/                 App Router pages and layouts
│   ├── src/components/          Landing, member, chat, and admin UI
│   ├── src/hooks/               TanStack Query hooks
│   ├── src/lib/                 Axios, Socket.IO, and Razorpay helpers
│   ├── src/provider/            Query and auth providers
│   ├── src/services/            Frontend API wrappers
│   ├── src/store/               Zustand state stores
│   └── src/validations/         Frontend Zod schemas
└── backend/
    ├── server.js                Express and Socket.IO entry point
    ├── src/routes/              HTTP route declarations
    ├── src/controller/          HTTP request handlers
    ├── src/services/            Business rules and integrations
    ├── src/repository/          Prisma data access
    ├── src/middlewares/         Auth, validation, rate limits, errors
    ├── src/configs/             Prisma, Redis, sessions, OAuth, sockets
    ├── src/validations/         Backend Zod schemas
    └── prisma/                  Schema, migrations, and seed script
```

### Frontend page groups

- Public: landing page, login, register, OTP verification, OAuth callback.
- Member: dashboard, home/feed, item detail, list item, messages, settings, points, cart, wishlist, notifications, profile.
- Admin: dashboard, pending items, users, reports, settings.
- Several member destinations currently display placeholder content.

## Database model

Schema source: [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma). PostgreSQL is the source of truth for persistent application records.

```mermaid
erDiagram
  User ||--o{ Item : lists
  User ||--o{ Report : submits
  Item ||--o{ Report : receives
  User ||--o{ SwapRequest : requests
  User ||--o{ SwapRequest : owns
  Item ||--o{ SwapRequest : concerns
  User ||--o| Wallet : owns
  Wallet ||--o{ WalletTopup : receives
  User ||--o{ WalletTopup : creates
  Wallet ||--o{ WalletTransaction : records
  User ||--o{ WalletTransaction : owns
  User ||--o{ Notification : receives
  User ||--o{ ConversationParticipant : joins
  Conversation ||--|{ ConversationParticipant : includes
  Conversation ||--o{ Message : contains
  User ||--o{ Message : sends
  User ||--o{ LoginHistory : records
  Conversation }o--o| Item : optionally_about
```

### Main models

| Model | Purpose | Important fields/links |
| --- | --- | --- |
| `User` | Member/admin account and profile | `role`, `email`, `password`, `avatar`, `points`, verification/block flags |
| `Item` | Clothing listing | Owner `userId`, images, category, condition, points value, `ItemStatus` |
| `Report` | Member complaint about an item | `reporterId`, `itemId`, reason, description, `ReportStatus` |
| `SwapRequest` | Proposed item exchange | Requester, owner, item, optional offered item, `SwapStatus` |
| `Wallet` | Account points balance | Unique user relation and balance |
| `WalletTopup` | Razorpay top-up attempt | Amount, points, order/payment IDs, status, expiry |
| `WalletTransaction` | Wallet ledger entry | Credit/debit, source, amount, resulting balance, reference |
| `webhookEvent` | Payment webhook idempotency and status | Unique event ID, payload, event type/status |
| `Notification` | Stored user notification | User, title, message, read flag, type |
| `Conversation` | Chat thread, optionally linked to an item | Participants and messages |
| `ConversationParticipant` | User membership and read position | Unique `(conversationId, userId)`, `lastReadAt` |
| `Message` | Conversation message | Sender, content, read flag, timestamp |
| `LoginHistory` | Login audit record | User, IP, user agent, status, timestamp |

### Enumerations

- `Role`: `USER`, `ADMIN`.
- `ItemStatus`: `PENDING`, `APPROVED`, `REJECTED`, `RESERVED`, `SWAPPED`, `REDEEMED`, `REMOVED`.
- `SwapStatus`: `PENDING`, `ACCEPTED`, `REJECTED`, `CANCELLED`, `COMPLETED`.
- `ReportStatus`: `PENDING`, `RESOLVED`, `DISMISSED`.
- `TopupStatus`: `CREATED`, `PAID`, `FAILED`, `EXPIRED`.
- `PointsType`: `CREDIT`, `DEBIT`.
- `PointsSource`: `TOPUP`, `PURCHASE`, `REFUND`.
- `WebhookStatus`: `RECEIVED`, `PROCESSED`, `FAILED`.

## Routes and pages

### API routes

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | Process health response |
| POST | `/api/auth/register` | Public, rate limited | Register and send OTP |
| POST | `/api/auth/verify-otp` | Public, rate limited | Verify email and start session |
| POST | `/api/auth/resend-otp` | Public, rate limited | Resend verification OTP |
| POST | `/api/auth/login` | Public, rate limited | Log in |
| POST | `/api/auth/logout` | Authenticated | End session |
| GET | `/api/auth/get` | Authenticated | Get session user |
| GET | `/api/auth/google` | Public | Start Google OAuth |
| GET | `/api/auth/google/callback` | OAuth callback | Complete Google OAuth |
| POST | `/api/user/list-item` | User | Submit listing |
| GET | `/api/user/items/feed` | User | Search/filter approved feed |
| GET | `/api/user/items/feed/:id` | User | Get approved item details |
| PATCH | `/api/user/change/user-details` | User | Update profile including avatar URL |
| PATCH | `/api/user/change/password` | User | Change password |
| POST | `/api/user/reports` | User | Submit complaint for an item |
| GET | `/api/imageKitUpload/auth` | User, rate limited | Get signed ImageKit upload fields |
| GET | `/api/admin/items/pending` | Admin | List pending listings |
| PATCH | `/api/admin/items/:id/approve` | Admin | Approve listing |
| PATCH | `/api/admin/items/:id/reject` | Admin | Reject listing |
| GET | `/api/admin/users` | Admin | Search and page users |
| PATCH | `/api/admin/users/:id/block` | Admin | Block user |
| PATCH | `/api/admin/users/:id/unblock` | Admin | Unblock user |
| GET | `/api/admin/reports` | Admin | Search/filter/page reports |
| PATCH | `/api/admin/reports/:id/resolve` | Admin | Resolve report |
| PATCH | `/api/admin/reports/:id/dismiss` | Admin | Dismiss report |
| POST | `/api/chat/converstaions` | User | Start conversation (current route spelling) |
| GET | `/api/chat/conversations` | User | List conversations |
| GET/POST | `/api/chat/conversations/:id/messages` | User | Read/send messages |
| PATCH | `/api/chat/conversations/:id/read` | User | Mark conversation read |
| GET | `/api/wallet/points` | User | Read points balance |
| POST | `/api/wallet/topup/order` | User | Create top-up order |
| POST | `/api/wallet/topup/verify` | User | Verify top-up payment |
| POST | `/api/webhooks/razorpay` | Razorpay | Process payment webhook |

### Route files

- Public/auth routes: `backend/src/routes/auth.route.js`.
- Member routes: `user.route.js`, `imageKit.route.js`, `chat.route.js`, `wallet.route.js`.
- Admin routes: `admin.route.js`.
- Payment webhook: `webhook.route.js`.
- Route mounting and middleware order: `backend/server.js`.

## Local setup

### Requirements

- Node.js 20 or newer and npm.
- PostgreSQL database.
- Redis server.
- ImageKit account for image upload features.
- Gmail OAuth2 credentials for OTP email.
- Google OAuth credentials for Google login.
- Razorpay credentials for payment features.

### 1. Configure backend

Create `backend/.env` using the variables below, then run:

```powershell
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run dev
```

- API default: `http://localhost:5000`.
- Health check: `http://localhost:5000/health`.

### 2. Configure frontend

Create `frontend/.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_URL=http://localhost:5000
```

Run:

```powershell
cd frontend
npm install
npm run dev
```

- Web app default: `http://localhost:3000`.
- Set backend `FRONTEND_URL=http://localhost:3000` for CORS and OAuth redirects.

## Environment variables

### Backend `backend/.env`

| Variable | Used for | Notes |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL / Prisma | PostgreSQL connection string |
| `REDIS_URL` | Session, OTP, rate limits | Defaults to local Redis |
| `SESSION_SECRET` | Session signing | Required; use a long random value |
| `PORT` | API port | Defaults to `5000` |
| `NODE_ENV` | Cookie security | Use `production` in production |
| `FRONTEND_URL` | CORS and OAuth redirect | Local frontend URL |
| `GOOGLE_USER` | OTP sender | Gmail account address |
| `GOOGLE_CLIENT_ID` | Google OAuth and Gmail OAuth2 | Provider client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth and Gmail OAuth2 | Secret; keep private |
| `GOOGLE_REFRESH_TOKEN` | OTP email delivery | Gmail OAuth2 refresh token |
| `GOOGLE_CALLBACK_URL` | Google OAuth callback | Defaults to API callback URL |
| `IMAGEKIT_PUBLIC_KEY` | Browser upload auth | Sent to browser as public key |
| `IMAGEKIT_PRIVATE_KEY` | ImageKit signature | Server only; never expose |
| `IMAGEKIT_URL_ENDPOINT` | ImageKit config | Must match the ImageKit account |
| `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | Frontend listing validation | Frontend-visible endpoint |
| `RAZORPAY_KEY_ID` | Razorpay orders | Payment integration |
| `RAZORPAY_KEY_SECRET` | Payment verification | Server only |

### Frontend `frontend/.env.local`

- `NEXT_PUBLIC_API_URL`: API base URL, normally `http://localhost:5000/api`.
- `NEXT_PUBLIC_URL`: Socket.IO server URL, normally `http://localhost:5000`.

## Database commands and seed data

- Schema: `backend/prisma/schema.prisma`.
- Migrations: `backend/prisma/migrations/`.
- Prisma config: `backend/prisma7.config.mjs`.
- Generate client: `npx prisma generate` from `backend/`.
- Apply deployed migrations: `npx prisma migrate deploy` from `backend/`.
- Create a development migration: `npx prisma migrate dev --name describe_change`.
- Seed: `npx prisma db seed`.
- Seed data is destructive to its sample records. Use only a disposable development database.
- Sample member credentials from the seed: `maya@test.com` / `password123`.

## Development commands

| Directory | Command | Purpose |
| --- | --- | --- |
| `frontend/` | `npm run dev` | Start Next.js development server |
| `frontend/` | `npm run build` | Create production build |
| `frontend/` | `npm run start` | Serve production build |
| `frontend/` | `npm run lint` | Run ESLint |
| `backend/` | `npm run dev` | Start API with nodemon |
| `backend/` | `npm start` | Start API with Node |
| `backend/` | `npx prisma generate` | Generate Prisma client |
| `backend/` | `npx prisma migrate deploy` | Apply migrations |

## How to contribute

1. Pick one feature or bug and identify its frontend page, service, API route, and database model.
2. Follow the layer path: route → controller → service → repository → Prisma.
3. Validate incoming data with the backend Zod schema. Add matching frontend validation when the UI needs it.
4. Keep API response shapes consistent with the frontend service and hook that consume them.
5. For schema changes, update `schema.prisma` and add a migration. Do not edit only the generated Prisma client.
6. Keep secrets in local environment files; never commit credentials.
7. Preserve existing UI styles and keep changes focused on the requested feature.
8. Run the relevant frontend lint/build or backend command when appropriate, and describe what you verified in the change summary.

## Known limitations

- Cart, wishlist, notifications, and points pages include placeholder UI.
- Swap request lifecycle and member-facing swap actions are not implemented end to end.
- Wallet and payment code exists, but point purchase/redemption is not fully connected to the member product flow.
- Admin dashboard metric and audit components are not backed by complete dedicated APIs.
- Chat has REST and Socket.IO foundations; verify the current event path before relying on realtime delivery. Conversation creation route currently uses the misspelled `converstaions` path.
- The backend package `test` script is a placeholder; no backend test suite is configured.
- Backend Dockerfile currently points to a different entry path/port than `server.js`; review it before using it as a deployment recipe.
