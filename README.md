# Refashion

> Swap your style. Save the circle.

Refashion is a clothing reuse marketplace built with Next.js, Express, PostgreSQL, and Prisma.

- Members create accounts, browse approved listings, save items, report listings, and use profile, cart, chat, and wallet features.
- Admins review listings, manage members, and process reports.
- Images are stored in ImageKit. Login sessions are stored in Redis.

## Contents

- [Part 1: Frontend](#part-1-frontend)
- [Part 2: Backend](#part-2-backend)
- [How the parts connect](#how-the-parts-connect)
- [Database model](#database-model)
- [Local setup](#local-setup)
- [Environment variables](#environment-variables)
- [How to contribute](#how-to-contribute)

## Part 1: Frontend

### Frontend technology

- **Next.js 16 and React 19:** App Router, pages, layouts, and client components.
- **Tailwind CSS 4:** responsive interface styling.
- **Axios:** REST requests with session credentials.
- **TanStack Query:** API data fetching, cache invalidation, and mutations.
- **Zustand:** current authentication state and admin UI state.
- **React Hook Form and Zod:** form state and validation.
- **Socket.IO client:** live chat connection.
- **browser-image-compression:** compress listing photos before upload.
- **lucide-react:** interface icons.

### Frontend structure

- `frontend/src/app/`: App Router pages and layouts.
  - `(auth)/`: login, registration, OTP verification, and OAuth callback.
  - `(main)/user/`: member pages.
  - `(main)/admin/`: admin pages.
- `frontend/src/components/`: landing, member, chat, and admin UI.
- `frontend/src/hooks/`: reusable React Query and client hooks.
- `frontend/src/lib/`: Axios, Socket.IO, and Razorpay browser helpers.
- `frontend/src/provider/`: authentication and React Query providers.
- `frontend/src/services/`: API functions grouped by feature.
- `frontend/src/store/`: Zustand stores.
- `frontend/src/validations/`: browser-side Zod schemas.
- `frontend/public/`: static images and assets.

### Frontend pages

- **Public:** `/`, `/login`, `/register`, `/verify-otp`, `/callback`.
- **Member:** `/user/home`, `/user/dashboard`, `/user/items/:id`, `/user/list-items`, `/user/messages`, `/user/settings`, `/user/profile`, `/user/cart`, `/user/wishlist`, `/user/points`, `/user/notifications`.
- **Admin:** `/admin/dashboard`, `/admin/pendingItems`, `/admin/users`, `/admin/reports`, `/admin/settings`.

### Frontend features

- **Authentication:** registration, OTP verification, password login, Google sign-in, and logout.
- **Marketplace:** browse and filter the approved item feed; open item details and view owner information.
- **Wishlist:** toggle the heart on a feed card or item page; saved items load from the database on `/user/wishlist`.
- **Listing:** validate listing details, request ImageKit upload authorization, upload photos, and submit a listing.
- **Profile and settings:** update account details and avatar; the profile dashboard shows account statistics and recent activity.
- **Reports:** submit a complaint from an item detail page.
- **Cart:** add an item and fetch the signed-in member's cart.
- **Chat:** open a conversation from an item, load conversations and history, send messages, and receive Socket.IO events.
- **Wallet:** fetch point balance and start a Razorpay top-up flow through the wallet hook.
- **Admin:** review pending listings, view members, and review or resolve product reports.
- **Notifications:** member navigation and route are present; notification records are represented in the database model.

### Frontend data flow

```mermaid
flowchart LR
  Page[App Router page] --> Component[Feature component]
  Component --> Hook[React Query hook]
  Hook --> Service[Frontend service]
  Service --> Axios[Axios with credentials]
  Axios --> API[Express API]
  API --> Cache[Query cache refresh]
  Cache --> Component
```

- Components handle user input and display query state.
- Hooks call service functions and invalidate related query keys after successful mutations.
- The shared Axios client uses `withCredentials: true` for session-backed API calls.
- OAuth callback reads the signed-in user and routes by role.

### Frontend commands

Run from `frontend/`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Part 2: Backend

### Backend technology

- **Node.js 22 and Express 5:** HTTP API and application middleware.
- **Prisma 7 and PostgreSQL:** schema, migrations, and database access.
- **Redis, express-session, connect-redis, and ioredis:** sessions, OTPs, and rate-limit storage.
- **Passport and passport-google-oauth20:** Google OAuth.
- **bcryptjs:** password hashing.
- **Zod:** request validation.
- **Socket.IO:** authenticated realtime chat events.
- **ImageKit:** signed upload authorization.
- **Nodemailer:** OTP email using Gmail OAuth2.
- **Razorpay:** wallet top-ups, payment verification, and webhook processing.
- **Helmet and CORS:** HTTP security headers and allowed browser origins.

### Backend structure

- `backend/server.js`: Express setup, middleware, route mounting, HTTP server, and Socket.IO startup.
- `backend/src/routes/`: URL definitions and route-level access controls.
- `backend/src/controller/`: parse requests, call services, and send HTTP responses.
- `backend/src/services/`: business rules and external service coordination.
- `backend/src/repository/`: Prisma reads and writes.
- `backend/src/middlewares/`: session authentication, role authorization, validation, rate limiting, and error handling.
- `backend/src/configs/`: Prisma, Redis, sessions, Passport, Razorpay, and Socket.IO configuration.
- `backend/src/validations/`: backend Zod schemas.
- `backend/src/utils/`: OTP, signatures, locks, and shared helpers.
- `backend/prisma/schema.prisma`: database models and relations.
- `backend/prisma/migrations/`: committed PostgreSQL migrations.
- `backend/prisma/seed.js`: development seed entry point.

### Backend request flow

```mermaid
flowchart LR
  Request[HTTP request] --> Route[Route and middleware]
  Route --> Controller[Controller]
  Controller --> Service[Service rules]
  Service --> Repository[Repository]
  Repository --> Prisma[Prisma Client]
  Prisma --> DB[(PostgreSQL)]
  Service --> External[Redis / ImageKit / Razorpay / Email]
  Controller --> Response[HTTP JSON response]
```

- User and admin routes check the session and role before calling controllers.
- Controllers take user identity from the session, not from a client-supplied user ID.
- Services validate business rules and coordinate repositories or integrations.
- Repositories perform database operations through Prisma.

### Backend route groups

| Base path | Main operations |
| --- | --- |
| `/api/auth` | Register, verify/resend OTP, login/logout, current user, Google OAuth |
| `/api/user` | Listing, feed/detail, profile/password, reports, cart, wishlist, activity, dashboard stats |
| `/api/admin` | Pending listing moderation, member management, report review |
| `/api/chat` | Start/list conversations, read message history, send messages, mark read |
| `/api/imageKitUpload` | Signed ImageKit upload authorization |
| `/api/wallet` | Read point balance, create a top-up, verify payment |
| `/api/webhooks` | Razorpay webhook receiver |
| `/health` | Health response for deployment checks |

### Backend feature rules

- **Authentication:** Express sessions use Redis; production cookies use HTTPS and cross-site cookie settings.
- **Listings:** members submit listings as pending; admins approve or reject them; the feed returns approved items.
- **Wishlist:** a unique user/item pair prevents duplicate saves; only approved items can be added, and a member cannot save their own item.
- **Reports:** report rows link the reporting member and item; admins can resolve or dismiss them.
- **Chat:** conversation membership is checked for message reads, writes, and Socket.IO room joins.
- **Admin access:** admin routes require an authenticated session with the `ADMIN` role.
- **Wallet:** payment signatures and webhook events are checked before wallet points are credited.

### Backend commands

Run from `backend/`:

| Command | Purpose |
| --- | --- |
| `npm install` | Install backend dependencies |
| `npm run dev` | Start API with nodemon |
| `npm start` | Start API with Node |
| `npx prisma generate` | Generate the Prisma Client |
| `npx prisma migrate deploy` | Apply committed migrations to the configured database |
| `npx prisma migrate dev --name describe_change` | Create and apply a development migration |
| `npx prisma db seed` | Run the configured seed script |

## How the parts connect

```mermaid
flowchart TD
  Browser[Next.js browser UI] --> Pages[App Router pages]
  Pages --> Hooks[React Query hooks and Zustand]
  Hooks --> Services[Frontend service functions]
  Services -->|Axios + session cookie| Routes[Express REST routes]
  Browser <-->|Session-authenticated Socket.IO| Socket[Socket.IO server]
  Browser -->|Signed direct upload| ImageKit[ImageKit]
  Routes --> Controllers[Controllers]
  Controllers --> Domain[Backend services]
  Domain --> Repositories[Prisma repositories]
  Repositories --> DB[(PostgreSQL)]
  Routes --> Redis[(Redis sessions and OTPs)]
  Domain --> Integrations[Email and Razorpay]
```

### Feature flows

#### Registration and login

```mermaid
sequenceDiagram
  actor Member
  participant Web as Next.js
  participant API as Express
  participant Redis
  participant DB as PostgreSQL
  Member->>Web: Submit registration form
  Web->>API: POST /api/auth/register
  API->>DB: Create account with password hash
  API->>Redis: Store OTP
  API-->>Member: Deliver OTP by email
  Member->>Web: Submit OTP
  Web->>API: POST /api/auth/verify-otp
  API->>DB: Mark account verified
  API->>Redis: Save authenticated session
  Web->>API: GET /api/auth/get
  API-->>Web: Return current session user
```

- Google sign-in starts at `GET /api/auth/google`; Google returns to `/api/auth/google/callback`.
- The backend saves the session before redirecting the browser to the frontend callback page.
- The callback fetches the session user and routes admins to `/admin/dashboard` and members to `/user/home`.

#### Listing and moderation

```mermaid
flowchart TD
  Form[Member enters listing details] --> Validate[Validate form]
  Validate --> Auth[Request ImageKit upload authorization]
  Auth --> Upload[Upload photos from browser to ImageKit]
  Upload --> Create[POST /api/user/list-item]
  Create --> Pending[(PENDING listing)]
  Pending --> Review[Admin reviews listing]
  Review -->|Approve| Approved[(APPROVED listing)]
  Review -->|Reject| Rejected[(REJECTED listing)]
  Approved --> Browse[Member feed and item detail]
```

#### Wishlist

```mermaid
sequenceDiagram
  actor Member
  participant UI as Feed or item detail
  participant API as /api/user
  participant DB as PostgreSQL
  Member->>UI: Click heart
  UI->>API: POST /wishlist/:itemId
  API->>API: Check session, role, item status, and ownership
  API->>DB: Insert unique user/item row
  DB-->>UI: Saved state
  Member->>UI: Open /user/wishlist
  UI->>API: GET /wishlist
  API->>DB: Fetch this member's saved approved items
  DB-->>UI: Render saved items
  Member->>UI: Click filled heart
  UI->>API: DELETE /wishlist/:itemId
  API->>DB: Delete this member's row
```

#### Product report

```mermaid
sequenceDiagram
  actor Member
  participant Detail as Item detail page
  participant API
  participant DB as PostgreSQL
  actor Admin
  Member->>Detail: Describe complaint for item
  Detail->>API: POST /api/user/reports
  API->>DB: Save report with member and item IDs
  Admin->>API: GET /api/admin/reports
  API->>DB: Load report, reporter, and item
  Admin->>API: Resolve or dismiss report
  API->>DB: Update report status
```

#### Profile avatar

- Browser requests upload authorization from `/api/imageKitUpload/auth`.
- Browser uploads the selected photo directly to ImageKit.
- Frontend sends the returned URL through `PATCH /api/user/change/user-details`.
- Backend updates `User.avatar` and the session user; the frontend refreshes profile state.

#### Cart

- Item detail sends `POST /api/user/cart/items`.
- Backend creates the member cart if needed and upserts the item into it.
- `GET /api/user/cart/items` returns the cart entries for the signed-in member.

#### Chat

```mermaid
sequenceDiagram
  actor Member
  participant UI as Messages UI
  participant API as REST and Socket.IO
  participant DB as PostgreSQL
  Member->>UI: Click Message owner
  UI->>API: POST /api/chat/conversations
  API->>DB: Find or create conversation
  UI->>API: Load conversations and message history
  Member->>UI: Send message
  UI->>API: Socket.IO send_message
  API->>DB: Save message
  API-->>UI: Emit new_message to conversation participants
```

- REST endpoints provide conversation history and read state.
- Socket.IO authenticates the same session and checks participation before joining a conversation room.

#### Wallet and payments

- Frontend requests the current balance from `GET /api/wallet/points`.
- A top-up creates a Razorpay order through `POST /api/wallet/topup/order`.
- The frontend submits Razorpay's payment response to `POST /api/wallet/topup/verify`.
- Webhook events are checked and recorded to keep payment crediting idempotent.

#### Recent activity

- Backend records supported events such as profile update, listing, report, cart add, and sent message.
- `GET /api/user/activity` returns recent events for the signed-in member.
- The profile dashboard maps event types to readable activity entries.

## Database model

- Schema source: [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma).
- PostgreSQL stores persistent application data; Prisma provides typed model queries and migrations.
- Foreign keys use cascades for dependent cart and wishlist rows.

```mermaid
erDiagram
  User ||--o{ Item : lists
  User ||--o{ WishlistItem : saves
  Item ||--o{ WishlistItem : appears_in
  User ||--o| Cart : owns
  Cart ||--o{ CartItem : contains
  Item ||--o{ CartItem : added_to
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
  User ||--o{ Activity : creates
  User ||--o{ ConversationParticipant : joins
  Conversation ||--|{ ConversationParticipant : includes
  Conversation ||--o{ Message : contains
  User ||--o{ Message : sends
  User ||--o{ LoginHistory : records
  Conversation }o--o| Item : optionally_about
```

### Models

| Model | Purpose | Main data |
| --- | --- | --- |
| `User` | Account and profile | Email, password hash, role, avatar, points, verification and block flags |
| `Item` | Clothing listing | Owner, text, category, images, points value, moderation status |
| `WishlistItem` | Saved member item | User/item pair, unique per pair, created timestamp |
| `Cart` | Member cart | One cart per user |
| `CartItem` | Cart entry | Cart/item pair, unique per pair, added timestamp |
| `Report` | Item complaint | Reporter, item, reason, description, status |
| `SwapRequest` | Proposed exchange | Requester, owner, item, optional offered item, status |
| `Wallet` | Point balance | One wallet per user |
| `WalletTopup` | Payment top-up | User/wallet, amount, points, Razorpay IDs, status |
| `WalletTransaction` | Points ledger | Credit/debit, source, amount, balance after |
| `webhookEvent` | Payment webhook record | Unique event ID, payload, processing status |
| `Notification` | User notification record | User, title, message, type, read state |
| `Activity` | Member activity event | User, event type, metadata, timestamp |
| `Conversation` | Chat thread | Participants, messages, optional item |
| `ConversationParticipant` | Chat membership | Unique conversation/user pair, last-read timestamp |
| `Message` | Chat message | Conversation, sender, text, read state |
| `LoginHistory` | Login audit record | User, IP, user agent, status, timestamp |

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

- Node.js 22 or newer and npm.
- PostgreSQL database.
- Redis instance.
- ImageKit account for photo uploads.
- Google OAuth credentials; Gmail OAuth2 credentials for OTP email.
- Razorpay credentials for wallet top-ups.

### 1. Configure and start the backend

- From the repository root, create `backend/.env` using the names in [Environment variables](#environment-variables).
- Set `FRONTEND_URL=http://localhost:3000`.
- Make sure PostgreSQL and Redis are running and their URLs are available to the backend.
- In a terminal:

```powershell
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run dev
```

- API listens on `http://localhost:5000` by default.
- Check `http://localhost:5000/health` for the health response.

### 2. Configure and start the frontend

- Create `frontend/.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_URL=http://localhost:5000
```

- In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

- Open `http://localhost:3000`.
- For Google OAuth, register this backend callback URL with Google:
  `http://localhost:5000/api/auth/google/callback`.
- For production, configure the deployed frontend origin, backend callback URL, OAuth credentials, and environment variables in their hosting dashboards.

### 3. Apply later schema changes

- Create a migration while developing:

```powershell
cd backend
npx prisma migrate dev --name describe_change
```

- Commit the new migration with the schema change.
- Apply committed migrations in the deployment environment:

```powershell
npx prisma migrate deploy
```

## Environment variables

### Backend `backend/.env`

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection URL |
| `SESSION_SECRET` | Session signing secret |
| `PORT` | HTTP port; defaults to `5000` |
| `NODE_ENV` | Runtime mode and secure cookie behavior |
| `FRONTEND_URL` | Frontend origin used by CORS, Socket.IO, and OAuth redirects |
| `GOOGLE_USER` | Gmail address used to send OTP emails |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Server-side OAuth client secret |
| `GOOGLE_REFRESH_TOKEN` | Gmail OAuth2 refresh token |
| `GOOGLE_CALLBACK_URL` | Optional Google OAuth callback override |
| `IMAGEKIT_PUBLIC_KEY` | ImageKit public upload key |
| `IMAGEKIT_PRIVATE_KEY` | Server-only ImageKit signing key |
| `IMAGEKIT_URL_ENDPOINT` | ImageKit account endpoint |
| `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | ImageKit endpoint used by listing URL validation |
| `RAZORPAY_PUBLIC_KEY` | Razorpay public key ID |
| `RAZORPAY_PRIVATE_KEY` | Server-side Razorpay secret |
| `RAZORPAY_WEBHOOK_SECRET` | Secret used to verify Razorpay webhook signatures |

### Frontend `frontend/.env.local`

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend API base URL, including `/api` |
| `NEXT_PUBLIC_URL` | Backend origin used to connect Socket.IO |

- Keep secrets out of frontend variables and source control.
- In production, configure these values in Render/Vercel settings rather than committing environment files.

## How to contribute

1. Find the user-facing route/component and trace its hook and service.
2. Keep backend changes in the existing route → controller → service → repository → Prisma flow.
3. Keep request validation in backend Zod schemas and align browser validation where needed.
4. Match backend response shapes to frontend service consumers.
5. Add a Prisma migration for each schema change; regenerate Prisma Client after editing the schema.
6. Add query invalidation for mutations so related pages refresh from the API.
7. Keep secrets in environment variables and never commit them.
8. Preserve the existing interface and scope changes to the requested feature.
9. Before opening a pull request, run the relevant frontend lint/build and backend migration/generation commands.
