# Refashion

> Swap your style. Save the circle.

Refashion is a clothing reuse marketplace. Members can submit pre-loved clothing, browse approved items, report listings, and use account features such as chat and points. Administrators moderate listings, users, and reports.

## Contents

- [Part 1: Frontend](#part-1-frontend)
- [Part 2: Backend](#part-2-backend)
- [How the parts connect](#how-the-parts-connect)
- [Database model](#database-model)
- [Local setup](#local-setup)
- [How to contribute](#how-to-contribute)
- [Known limitations](#known-limitations)

## Part 1: Frontend

### Frontend technology

- Next.js 16 and React 19: App Router pages, layouts, and client UI.
- Tailwind CSS 4: styling.
- Axios: API requests with session credentials.
- TanStack Query: server data, caching, mutations, and refreshes.
- Zustand: authentication and admin filter state.
- React Hook Form and Zod: form state and validation.
- Socket.IO client: chat connection foundation.
- `browser-image-compression`: compress listing photos before upload.
- `lucide-react`: interface icons.

### Frontend structure

- `frontend/src/app/`: route pages and shared layouts.
- `frontend/src/components/`: landing, member, chat, and admin UI.
- `frontend/src/hooks/`: TanStack Query hooks and reusable client hooks.
- `frontend/src/lib/`: Axios, socket, and Razorpay browser helpers.
- `frontend/src/provider/`: auth and TanStack Query providers.
- `frontend/src/services/`: API wrappers grouped by feature.
- `frontend/src/store/`: Zustand stores.
- `frontend/src/validations/`: frontend Zod schemas.
- `frontend/public/`: static assets.

### Frontend pages

- Public: `/`, `/login`, `/register`, `/verify-otp`, `/callback`.
- Member: `/user/dashboard`, `/user/home`, `/user/items/:id`, `/user/list-items`, `/user/messages`, `/user/settings`, `/user/points`, `/user/cart`, `/user/wishlist`, `/user/notifications`, `/user/profile`.
- Admin: `/admin/dashboard`, `/admin/pendingItems`, `/admin/users`, `/admin/reports`, `/admin/settings`.
- Several member routes are currently placeholders; see [Known limitations](#known-limitations).

### Frontend feature flow

- Forms validate in the browser, then call a feature service.
- Query hooks call services and keep API results in TanStack Query cache.
- Mutations update state and invalidate relevant cached queries.
- The Axios client sends cookies so the API can read the Redis-backed session.
- Item listing and avatar photos upload directly from the browser to ImageKit using signed upload authorization from the API.

### Frontend commands

Run from `frontend/`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve a production build |
| `npm run lint` | Run ESLint |

## Part 2: Backend

### Backend technology

- Node.js and Express 5: REST API and middleware.
- Prisma 7 and PostgreSQL: database schema and data access.
- Redis, `express-session`, `connect-redis`, and `ioredis`: sessions, OTPs, and rate limit support.
- Passport and Google OAuth strategy: Google sign in.
- `bcryptjs`: password hashing.
- Zod: request validation.
- Socket.IO: realtime chat foundations.
- ImageKit: signed image upload authorization.
- Nodemailer: OTP email delivery with Gmail OAuth2.
- Razorpay: wallet top-up and webhook foundations.
- Helmet and CORS: HTTP security headers and browser origin configuration.

### Backend structure

- `backend/server.js`: Express app setup, middleware, route mounting, HTTP server, Socket.IO startup.
- `backend/src/routes/`: endpoint definitions and route middleware.
- `backend/src/controller/`: request/response handling.
- `backend/src/services/`: application rules and integrations.
- `backend/src/repository/`: Prisma database operations.
- `backend/src/middlewares/`: authentication, role checks, validation, rate limits, error responses.
- `backend/src/configs/`: Prisma, Redis, sessions, OAuth, Razorpay, Socket.IO.
- `backend/src/validations/`: backend Zod schemas.
- `backend/src/utils/`: shared errors, OTP, signing, locks, and constants.
- `backend/prisma/`: schema, migrations, and seed script.

### Backend request flow

```mermaid
flowchart LR
  Route[Route + middleware] --> Controller[Controller]
  Controller --> Service[Service]
  Service --> Repository[Repository]
  Repository --> Prisma[Prisma Client]
  Prisma --> Database[(PostgreSQL)]
```

- Routes apply authentication, role access, and request validation.
- Controllers read request/session data and return HTTP status and JSON.
- Services enforce business rules and coordinate integrations.
- Repositories perform database reads and writes through Prisma.

### Backend route groups

- `/api/auth`: register, verify/resend OTP, login/logout, session lookup, Google OAuth.
- `/api/user`: listing submission, approved feed/detail, profile/password updates, reports.
- `/api/imageKitUpload`: signed ImageKit upload authorization.
- `/api/admin`: listing moderation, user administration, report review.
- `/api/chat`: conversation and message REST endpoints.
- `/api/wallet`: wallet points and top-up operations.
- `/api/webhooks`: Razorpay webhook receiver.
- `/health`: process health response.

### Backend commands

Run from `backend/`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start API with nodemon |
| `npm start` | Start API with Node |
| `npx prisma generate` | Generate Prisma client |
| `npx prisma migrate deploy` | Apply committed migrations |
| `npx prisma migrate dev --name describe_change` | Create/apply a development migration |
| `npx prisma db seed` | Load development sample data |

## How the parts connect

```mermaid
flowchart LR
  Browser[Frontend pages and components] --> Services[Frontend services]
  Services --> Hooks[Hooks / TanStack Query]
  Hooks -->|Axios + cookie| API[Backend Express routes]
  Browser -->|Signed image upload| ImageKit[ImageKit]
  Browser <-->|Socket.IO| API
  API --> Controllers[Controllers]
  Controllers --> Business[Services]
  Business --> Repositories[Repositories]
  Repositories --> DB[(PostgreSQL via Prisma)]
  API --> Redis[(Redis)]
  API --> External[Email / Razorpay / ImageKit auth]
```

### Feature flows

#### Registration and login

```mermaid
sequenceDiagram
  actor Member
  participant Web as Frontend
  participant API as Backend
  participant Redis
  participant DB as PostgreSQL
  Member->>Web: Register
  Web->>API: POST /api/auth/register
  API->>DB: Store account and password hash
  API->>Redis: Store OTP
  API-->>Member: Send OTP by email
  Member->>Web: Submit OTP
  Web->>API: POST /api/auth/verify-otp
  API->>DB: Mark account verified
  API->>Redis: Create session
```

- Google OAuth uses `/api/auth/google` and `/api/auth/google/callback`.
- Auth state is loaded by `AuthProvider`; `proxy.js` and protected layouts check access.

#### Listing and review

```mermaid
flowchart TD
  Form[Member completes listing form] --> Valid[Frontend validation]
  Valid --> Signed[Get ImageKit upload signature]
  Signed --> Photos[Upload photos to ImageKit]
  Photos --> Submit[POST /api/user/list-item]
  Submit --> Pending[(PENDING item)]
  Pending --> Admin[Admin reviews listing]
  Admin -->|Approve| Approved[(APPROVED)]
  Admin -->|Reject| Rejected[(REJECTED)]
  Approved --> Feed[Member feed and item detail]
```

#### Product report

```mermaid
sequenceDiagram
  actor Member
  participant Web as Item detail
  participant API
  participant DB as PostgreSQL
  actor Admin
  Member->>Web: Open Report and enter complaint
  Web->>API: POST /api/user/reports
  API->>DB: Save report linked to user and item
  Admin->>API: GET /api/admin/reports
  API->>DB: Return report, reporter, and item
  Admin->>API: Resolve or dismiss report
  API->>DB: Update report status
```

#### Profile avatar

- Frontend requests a signed upload token from `/api/imageKitUpload/auth`.
- Browser uploads the photo to ImageKit.
- Frontend sends the returned image URL through `/api/user/change/user-details`.
- Backend saves the URL in `User.avatar` and returns the updated user.

#### Chat

- REST API supports conversation listing, message history, sending, and read state.
- Services check conversation membership before message operations.
- Socket.IO attaches the session middleware and has conversation room events.

#### Points and payments

- Wallet and top-up models, services, routes, Razorpay verification, and webhook foundations exist.
- Complete item purchase/redemption flow is not connected end to end.

## Database model

- Schema source: [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma).
- PostgreSQL stores the persistent product records; Prisma is the data access layer.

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

### Models

| Model | Purpose | Key relationships/fields |
| --- | --- | --- |
| `User` | Account and profile | Role, email, password hash, avatar, points, verification/block flags |
| `Item` | Clothing listing | Belongs to owner; images, category, condition, points, status |
| `Report` | Complaint about an item | Belongs to reporter and item; reason, description, status |
| `SwapRequest` | Proposed exchange | Requester, owner, item, optional offered item, status |
| `Wallet` | Points balance | One wallet per user |
| `WalletTopup` | Payment top-up record | User/wallet, amount, points, Razorpay IDs, status |
| `WalletTransaction` | Points ledger entry | User/wallet, credit/debit, source, amount, balance after |
| `webhookEvent` | Payment webhook record | Unique event ID, payload, event type, processing status |
| `Notification` | Stored notification | Belongs to user; message and read flag |
| `Conversation` | Chat thread | Participants, messages, optional item reference |
| `ConversationParticipant` | Conversation membership | Unique conversation/user pair and read timestamp |
| `Message` | Chat message | Conversation, sender, content, read flag |
| `LoginHistory` | Login audit entry | User, IP, user agent, status, timestamp |

### Enums

- `Role`: `USER`, `ADMIN`.
- `ItemStatus`: `PENDING`, `APPROVED`, `REJECTED`, `RESERVED`, `SWAPPED`, `REDEEMED`, `REMOVED`.
- `SwapStatus`: `PENDING`, `ACCEPTED`, `REJECTED`, `CANCELLED`, `COMPLETED`.
- `ReportStatus`: `PENDING`, `RESOLVED`, `DISMISSED`.
- `TopupStatus`: `CREATED`, `PAID`, `FAILED`, `EXPIRED`.
- `PointsType`: `CREDIT`, `DEBIT`; `PointsSource`: `TOPUP`, `PURCHASE`, `REFUND`.
- `WebhookStatus`: `RECEIVED`, `PROCESSED`, `FAILED`.

## Local setup

### Requirements

- Node.js 20 or newer and npm.
- PostgreSQL and Redis.
- ImageKit account for photo upload.
- Gmail OAuth2 settings for OTP email.
- Google OAuth credentials for Google login.
- Razorpay credentials for payment features.

### Configure and start backend

- Create `backend/.env` with the backend variables below.
- Run:

```powershell
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run dev
```

- API defaults to `http://localhost:5000`; health endpoint is `/health`.

### Configure and start frontend

- Create `frontend/.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_URL=http://localhost:5000
```

- Set backend `FRONTEND_URL=http://localhost:3000`.
- Run:

```powershell
cd frontend
npm install
npm run dev
```

- Open `http://localhost:3000`.

## Environment variables

### Backend `backend/.env`

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection; defaults to local Redis |
| `SESSION_SECRET` | Required session signing secret |
| `PORT` | API port; defaults to `5000` |
| `NODE_ENV` | Runtime mode and secure cookie setting |
| `FRONTEND_URL` | CORS origin and OAuth redirect base |
| `GOOGLE_USER` | Gmail sender address |
| `GOOGLE_CLIENT_ID` | Google login and Gmail OAuth2 client ID |
| `GOOGLE_CLIENT_SECRET` | OAuth2 secret; server only |
| `GOOGLE_REFRESH_TOKEN` | Gmail OAuth2 refresh token |
| `GOOGLE_CALLBACK_URL` | Optional Google OAuth callback override |
| `IMAGEKIT_PUBLIC_KEY` | Public upload key |
| `IMAGEKIT_PRIVATE_KEY` | Server-side signing secret |
| `IMAGEKIT_URL_ENDPOINT` | ImageKit account endpoint |
| `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | Frontend listing URL validation endpoint |
| `RAZORPAY_KEY_ID` | Razorpay public key ID |
| `RAZORPAY_KEY_SECRET` | Server-side payment verification secret |

### Frontend `frontend/.env.local`

- `NEXT_PUBLIC_API_URL`: Express API base URL.
- `NEXT_PUBLIC_URL`: backend origin used for Socket.IO.

## How to contribute

1. Identify the frontend page/component, service/hook, API route, and model involved.
2. Keep backend work in route → controller → service → repository → Prisma layers.
3. Validate backend request data with Zod; keep frontend validation aligned where applicable.
4. Keep response shapes aligned with frontend service consumers.
5. Add a Prisma migration when changing the schema; do not edit generated client output by hand.
6. Keep secrets in local environment files and never commit them.
7. Keep changes scoped and preserve the existing UI style.
8. Run relevant lint/build/database commands and report what was verified.

## Known limitations

- Cart, wishlist, notifications, and points pages contain placeholder UI.
- Swap request lifecycle and member swap actions are not complete end to end.
- Wallet top-up foundations exist, but redemption and purchase are incomplete.
- Admin dashboard metrics and audit visuals do not have complete dedicated API data.
- Chat has REST and Socket.IO foundations; verify realtime event delivery before relying on it. Conversation creation route currently has the misspelled path `/api/chat/converstaions`.
- Backend test script is a placeholder; no backend test suite is configured.
- Dockerfile entry path and exposed port do not match `server.js`; review before using it for deployment.

- This repository is an active build. UI pages, API foundations, and complete user flows coexist.
- Working flows include email/password registration, OTP verification, Google OAuth, profile updates, listing submission, listing moderation, user administration, report submission and review, and REST chat foundations.
- Some member pages and product flows are placeholders or incomplete. See [Known limitations](#known-limitations).
