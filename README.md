# QuickDrop — Full-Stack 10-Minute Quick Commerce Platform

**QuickDrop** is a full-stack quick-commerce platform built with:
1. **React Native Mobile Storefront (`src/`):** Customer app using Clean Architecture (`domain` → `data` → `presentation` + `theme`), wired directly to the PostgreSQL-backed REST API (`remote_http` mode) with explicit loading/retry handling when the backend is offline.
2. **Node.js + Express + PostgreSQL Backend (`backend/`):** Storefront REST API (`/api/v1/*`), Admin CMS API (`/api/cms/*`), Order & Sales CRM API (`/api/crm/*`), HMAC-SHA256 JWT Auth (`/api/admin/login` & `/api/v1/auth/otp/verify`), image upload serving (`/uploads/*`), and real-time Server-Sent Events (`/api/events/*`).
3. **Web CMS & Sales/Order CRM Command Center (`/admin`):** Standalone browser dashboard served from `backend/public/admin/` for managing products, multi-size variants, images, categories, hero banners, specialty collections, promo coupons, dark stores/surge fees, order dispatch, B2B/VIP sales leads & analytics, customer wallets/Pass membership, and support tickets.

---

## Table of Contents
1. [Prerequisites](#1-prerequisites)
2. [Quick Start Guide](#2-quick-start-guide)
3. [How to Use the Web CMS & CRM Dashboard (`/admin`)](#3-how-to-use-the-web-cms--crm-dashboard-admin)
4. [How to Use the Mobile App (`src/`)](#4-how-to-use-the-mobile-app-src)
5. [Environment Variables & Docker Deployment](#5-environment-variables--docker-deployment)
6. [REST & Real-Time SSE API Reference](#6-rest--real-time-sse-api-reference)
7. [Project Structure](#7-project-structure)
8. [Design System & Coding Rules](#8-design-system--coding-rules)
9. [Verification, Testing & CI Commands](#9-verification-testing--ci-commands)

---

## 1. Prerequisites

- **Node.js:** `>= 22.11.0`
- **PostgreSQL:** `16` (via Docker Compose or local Homebrew/system Postgres)
- **Mobile Tooling:** Xcode / iOS Simulator (macOS) and/or Android Studio + Android SDK / Emulator
- **Watchman (optional for Metro):** standard React Native setup

---

## 2. Quick Start Guide

### Step 1 — Start PostgreSQL & Backend Server (`backend/`)

```bash
cd backend
cp .env.example .env           # Customize DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD, JWT_SECRET if needed
docker compose up -d           # Starts PostgreSQL 16 container on localhost:5432
npm install
npm run dev                    # Starts Express + auto-migrates schema.sql + seeds initial data
```

When the server starts, you will see:
- **API Health Check:** `http://localhost:4000/api/health`
- **Web CMS & Order CRM Dashboard:** `http://localhost:4000/admin`

> **Note:** On boot (`AUTO_SEED_EMPTY=true`), `backend/src/server.ts` automatically runs `schema.sql` migrations and seeds categories, products, variants, banners, collections, combos, storefront config, coupons, dark stores, sample customers, orders, sales leads, and support tickets if empty. You can also run migrations/seeds explicitly with `npm run db:migrate` and `npm run db:seed`.

### Step 2 — Run the React Native Mobile App (Root Directory)

Open a new terminal in the repository root:

```bash
npm install
npm start                      # Starts Metro bundler on port 8081
```

In another terminal, launch on iOS or Android:

```bash
npm run ios                    # Connects to http://127.0.0.1:4000 by default
npm run android                # Connects to http://10.0.2.2:4000 (host loopback) by default
```

> **Android Emulator / USB Device Tip:** If Metro is already running and you see *"Unable to load script"*, run:
> ```bash
> adb reverse tcp:8081 tcp:8081
> adb reverse tcp:4000 tcp:4000   # Needed only if using 127.0.0.1 on a USB physical Android device
> ```

#### Launching from Android Studio (`▶` Run Button)
1. Open the **`android/`** subdirectory (`open -a "Android Studio" ./android` on macOS so Gradle picks up Node from `PATH`).
2. Start Metro separately with `npm start` in the root folder.
3. Wait for Gradle Sync, pick configuration `app` + your emulator/device, and click **Run (`▶`)**.

---

## 3. How to Use the Web CMS & CRM Dashboard (`/admin`)

1. Open **`http://localhost:4000/admin`** in Chrome/Safari/Firefox.
2. **Sign In:** Enter admin credentials configured in `backend/.env` (default dev credentials prefilled in the login dialog):
   - **Email:** `admin@quickdrop.in`
   - **Password:** `quickdrop-admin`
3. Once signed in, the top bar displays:
   - `PostgreSQL: OK` status pill
   - `Live Stream: Connected` SSE pill (dashboard auto-refreshes whenever new mobile orders, rider chat messages, or catalog changes occur)
   - Live KPI cards (`Total Revenue`, `Avg Order Value`, `Live Orders`, `Sales Pipeline`, `Open Support Tickets`, `Low Stock SKUs <= 5`)

### Dashboard Tabs

1. **Order CRM (`Order CRM`):**
   - Filter orders by stage (`All`, `Live`, `Confirmed`, `Packing`, `Assigned`, `Out for Delivery`, `Delivered`, `Cancelled`) or search by `QD-` order number, customer name, phone, or hub.
   - Click **`+ Create Order`** to dispatch a manual/B2B phone order directly from the CRM.
   - Click quick stage buttons (`→ packing`, `→ assigned`, etc.) or **Manage** to edit rider name, rider phone, ETA, cancel reason (atomic stock restoration in PostgreSQL), or send live CRM/rider chat messages.
   - Click **Export Orders CSV** to download an invoice/order spreadsheet.

2. **Sales & Leads (`Sales & Leads`):**
   - View live analytics cards (`Revenue by Payment Mode`, `Top Selling SKUs`, `Dark Store Hub Performance`, and `Sales Lead Funnel`).
   - Track B2B/VIP sales leads across stages (`New`, `Contacted`, `Qualified`, `Proposal`, `Won`, `Lost`), advance stages inline, add/edit/delete leads, or click **Export Leads CSV**.

3. **Catalog & Storefront CMS (`Catalog & Storefront CMS`):**
   - **Products:** Click **`+ Add Product`** or **Edit** to manage multi-pack-size variants (pack label, selling price, MRP), stock count, category, and product image (paste a URL or choose a PNG/JPEG/WEBP file to upload directly via `/api/cms/upload-image`). Use **`+10 Stock`**, **Hide / Publish**, or **Delete** inline.
   - **Bulk Tools:** **Export CSV** or **Bulk JSON Import** (`POST /api/cms/products/bulk`).
   - **Categories, Hero Banners, Specialty Collections & Smart Combos:** Add or **Edit** categories (`subCategories`, emoji, tagline), publish/edit/delete hero banners with custom accent hex colors & uploaded banner photos, manage specialty store collections, and bundle SKUs into **Smart Combos** (`GET/POST/DELETE /api/cms/combos`).

4. **Promo Coupons (`Promo Coupons`):**
   - Create flat (`₹`) or percentage (`%`) discount coupons with minimum order thresholds, and **Pause / Activate** or **Delete** coupons.

5. **Customers CRM (`Customers CRM`):**
   - View customer profiles, wallet cash, QuickCoins, order counts, and lifetime spend.
   - Credit wallet bonuses (**`+₹100 Wallet`**) or toggle **QuickDrop Pass** membership live.

6. **Support Tickets (`Support Tickets`):**
   - Monitor open customer escalations from mobile Help & Support and click **Mark Resolved**.

7. **Dark Stores & Surge (`Dark Stores & Surge`):**
   - Add new Dark Store hubs with base ETA and pincode.
   - Toggle hubs **Open / Closed** (temporarily prevents checkout in that hub on the mobile app) and toggle **Peak Surge Fees (`₹15`)** reflected directly in the mobile cart Bill Details.

---

## 4. How to Use the Mobile App (`src/`)

### Customer Flows
- **Browse & Search:** Home shelf sections, Flash Deals countdown, Category tabs, Specialty Collections, Smart Combos, dietary Veg-only filter, and Recent/Trending Search (`SearchScreen`).
- **Product Variants & Cart:** Tap any product card for multi-pack pricing (`ProductDetailModal`), add/increment items on cards, apply CMS promo coupons (`CouponModal`), choose carry-bag/tip/delivery instructions, redeem QuickCoins, verify UPI/Card checkouts, or check out via QuickDrop Cash wallet or COD (`CartScreen`).
- **Dark Store Status & Surge:** Cart Bill Details dynamically shows active surge fees and alerts/blocks checkout if your selected dark store hub is closed in `/admin`.
- **Live Order Tracking:** Track stage progression (`confirmed` → `packing` → `assigned` → `out_for_delivery` → `delivered`), view live map/checkpoint, chat with delivery partner, cancel orders (restoring stock), rate delivered orders (`OrderTrackingScreen`), or export itemized GST invoice (`InvoiceModal`).
- **Account, Wallet & Subscriptions:** Sign in via Mobile OTP (demo OTP `1234`) / Email / Sign Up (with `QUICKREF50` referral bonus) in `AuthModal`, manage saved delivery addresses (`AddressModal`), top up wallet (`WalletModal`), activate QuickDrop Pass (`PassModal`), save/reorder QuickLists (`ShoppingListsModal`), manage recurring morning drops (`SubscriptionsModal`), scratch Daily Rewards (`RewardsModal`), toggle **Dark Mode**, or raise Support tickets (`SupportModal`).

### Backend Connection & Sync
- By default at runtime (`API_RUNTIME_CONFIG` in [apiConfig.ts](file:///Users/ronakjeengar/Desktop/QuickDrop/src/core/config/apiConfig.ts)), the app connects directly to the Node/PostgreSQL backend (`http://127.0.0.1:4000` on iOS, `http://10.0.2.2:4000` on Android).
- Pull down to refresh on **Home** or **Orders**, or tap **PostgreSQL API Sync** (`testID="account-datasource-row"`) in **Account** to refresh catalog, dark store surge/open status, and live order stages.
- If the backend rejects a checkout (e.g., closed dark store or insufficient stock/wallet), the app rolls back the optimistic order, restores the cart/stock/wallet, and displays the server error toast.
- If the backend is unreachable at startup, `HomeScreen` displays an error banner with a **Retry** action.
- While viewing an active live order, `AppStore` polls `GET /api/v1/orders/:id` every 8 seconds and triggers toast alerts on stage changes made in `/admin`.

---

## 5. Environment Variables & Docker Deployment

Configure `backend/.env` using [backend/.env.example](file:///Users/ronakjeengar/Desktop/QuickDrop/backend/.env.example):

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `PORT` | `4000` | Express HTTP server port |
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/quickdrop` | PostgreSQL connection string |
| `CORS_ORIGIN` | `*` | Allowed CORS origin(s) |
| `AUTO_SEED_EMPTY` | `true` | Auto-seed starter CMS/CRM data when `categories` is empty |
| `JWT_SECRET` | `quickdrop-dev-hmac-secret-change-in-prod` | HMAC-SHA256 secret for customer & admin Bearer tokens & payment receipts |
| `ADMIN_EMAIL` | `admin@quickdrop.in` | `/admin` console login email |
| `ADMIN_PASSWORD` | `quickdrop-admin` | `/admin` console login password |
| `REQUIRE_ADMIN_AUTH` | `true` | Enforce Bearer admin JWT on `/api/cms/*`, `/api/crm/*`, `/api/events/admin` |

### Docker Build & Run (Backend + Admin Web Dashboard)

```bash
cd backend
docker build -t quickdrop-backend .
docker run -p 4000:4000 \
  -e DATABASE_URL=postgresql://postgres:postgres@host.docker.internal:5432/quickdrop \
  -e JWT_SECRET=your-production-secret \
  quickdrop-backend
```

---

## 6. REST & Real-Time SSE API Reference

### Auth, Health & Events
- `GET /api/health` — Database readiness probe
- `POST /api/admin/login` — Exchange admin email/password for Bearer token
- `GET /api/admin/me` — Verify active admin session *(Admin Bearer)*
- `GET /api/events/admin?token=<jwt>` — SSE stream for Web `/admin` live dashboard updates *(Admin token)*
- `GET /api/events/orders/:id` — SSE stream for individual customer order events

### Public Storefront (`/api/v1`)
- `GET /api/v1/catalog/home` — Active categories, banners, published products, dark stores, collections, combos, coupons & storefront config
- `GET /api/v1/storefront/config` — Pricing rules, delivery slots, payment options, rewards & FAQs
- `GET /api/v1/stores` — All dark store hubs & surge configuration
- `GET /api/v1/catalog/search?q=&categoryId=` — Catalog search
- `GET /api/v1/coupons` & `POST /api/v1/coupons/validate` — Active offers & cart validation
- `POST /api/v1/auth/otp/verify`, `GET /api/v1/auth/profile/:id`, & `PATCH /api/v1/auth/profile/:id` — Consumer OTP auth (returns Bearer JWT) & profile reads/updates
- `POST /api/v1/payments/verify` — Digital payment HMAC receipt generator/verifier
- `GET/POST/DELETE /api/v1/account/addresses` — Persistent consumer addresses
- `GET/POST /api/v1/account/wallet/transactions` & `/account/wallet/topup` — Wallet ledger & top-up
- `GET/PUT /api/v1/account/cart` — Persistent cart sync
- `GET/POST /api/v1/account/lists` — Persistent saved QuickLists
- `GET/POST/DELETE /api/v1/account/subscriptions` — Recurring delivery subscriptions
- `POST /api/v1/account/rewards/claim` — Claim daily mystery box reward
- `GET/POST /api/v1/orders`, `GET /api/v1/orders/:id`, `POST /api/v1/orders/:id/cancel|rate|messages` — Consumer order lifecycle & rider chat
- `GET/POST /api/v1/support/tickets` — List & submit support escalations

### Web CMS (`/api/cms` — *Admin Bearer Required*)
- `GET/POST /api/cms/categories`
- `GET/POST /api/cms/products`, `POST /api/cms/products/bulk`, `PATCH/DELETE /api/cms/products/:id`
- `GET/POST /api/cms/banners`, `DELETE /api/cms/banners/:id`
- `GET/POST /api/cms/collections`, `DELETE /api/cms/collections/:id`
- `GET/POST /api/cms/combos`, `DELETE /api/cms/combos/:id`
- `GET/POST /api/cms/coupons`, `DELETE /api/cms/coupons/:code`
- `GET/POST /api/cms/stores`
- `POST /api/cms/upload-image` — Uploads base64 PNG/JPEG/WEBP files (`<= 1.5 MB`) served from `/uploads/*`

### Order & Sales CRM (`/api/crm` — *Admin Bearer Required*)
- `GET /api/crm/dashboard` — KPI summary metrics (revenue, AOV, live orders, pipeline value, tickets, low stock)
- `GET /api/crm/analytics` — Payment breakdown, top SKUs, hub breakdown, and sales lead funnel
- `GET/POST /api/crm/orders`, `GET/PATCH /api/crm/orders/:id`, `POST /api/crm/orders/:id/messages`
- `GET /api/crm/customers`, `PATCH /api/crm/customers/:id`
- `GET /api/crm/tickets`, `PATCH /api/crm/tickets/:id/resolve`
- `GET/POST /api/crm/leads`, `DELETE /api/crm/leads/:id`

---

## 7. Project Structure

```text
QuickDrop/
├── .github/workflows/ci.yml           # CI pipeline: mobile typecheck/lint/Jest + backend build/tests
├── App.tsx                            # Root app shell, SafeAreaProvider, ErrorBoundary & modals
├── metro.config.js / jest.config.js   # Metro + Jest SVG & React Native config
├── __mocks__/svgMock.js               # Jest *.svg component mock
├── __tests__/                         # App E2E, Architecture DI, Commerce Engine, Core/UI & HTTP API tests
├── backend/
│   ├── Dockerfile / .dockerignore     # Multi-stage Node 22 container image for API & /admin
│   ├── docker-compose.yml             # PostgreSQL 16 local database service
│   ├── .env.example                   # Backend & admin auth environment variables template
│   ├── public/
│   │   ├── admin/                     # Web-only CMS & Sales/Order CRM Dashboard (HTML/CSS/JS)
│   │   └── uploads/                   # Uploaded product & banner images served at /uploads/*
│   ├── src/
│   │   ├── config/env.ts              # Typed runtime environment config
│   │   ├── db/                        # pool.ts, schema.sql, migrate.ts, seed.ts
│   │   ├── middleware/                # errorHandler.ts, auth.ts (HMAC JWT + rate limiter)
│   │   ├── repositories/              # CmsRepository.ts & CrmRepository.ts (PostgreSQL queries)
│   │   ├── routes/                    # adminAuthRoutes, eventsRoutes, storefrontRoutes, cmsRoutes, crmRoutes, uploadRoutes
│   │   ├── services/eventBus.ts       # Real-time SSE event emitter hub
│   │   ├── app.ts & server.ts         # Express app factory & PostgreSQL bootstrap
│   └── test/backendApi.test.ts        # Node native HTTP tests covering API, auth, CMS, CRM & /admin
└── src/
    ├── assets/                        # Brand PNG icons & SVG artwork
    ├── core/
    │   ├── config/apiConfig.ts        # Platform-aware backend URL & remote_http runtime config
    │   ├── constants/                 # appConstants.ts, logos.ts, strings.ts
    │   ├── di/container.ts            # DI root wiring Http*RemoteDataSources -> Repos -> UseCases
    │   ├── errors/ & types/           # AppError hierarchy & Result<T> types
    │   ├── storage/appStorage.ts      # Key-value persistence + pluggable native storage adapter hook
    │   └── utils/                     # Shared formatters & validators
    ├── domain/                        # Pure entities, Repository interfaces & UseCases
    ├── data/
    │   ├── datasources/               # RemoteDataSources, httpClient, HttpQuickDropApi, HttpRemoteDataSources
    │   ├── mappers/backendMappers.ts  # Backend DTO -> Mobile entity mappers + resolveBackendMediaUrl
    │   └── models/ & repositories/    # Mapper models & *RepositoryImpl implementations
    ├── presentation/
    │   ├── components/                # Presentation component exports
    │   └── state/                     # useCatalogState, useCartController, useOrdersController, useAuthController, useAccountState, useNavigationState, useToastController
    ├── services/quickDropApi.ts       # Compatibility facade over DI UseCases
    ├── store/AppStore.tsx             # Unified React Context store & background backend sync
    ├── theme/                         # colors.ts (FOOD_APP_THEME & DARK_APP_THEME), responsive.ts, spacing.ts, typography.ts
    ├── components/                    # AppImage, svg/*, ProductCard, BottomTabBar, FloatingCartBar, BottomSheetModal, feature modals
    └── screens/                       # HomeScreen, CategoriesScreen, SearchScreen, CartScreen, OrdersScreen, OrderTrackingScreen, AccountScreen
```

---

## 8. Design System & Coding Rules

1. **Theme Tokens ([src/theme/colors.ts](file:///Users/ronakjeengar/Desktop/QuickDrop/src/theme/colors.ts)):** Always style with `FOOD_APP_THEME` / `DARK_APP_THEME` (`heroOrange: #FE600D`, `brandOrange: #FC4C02`, `badgeYellowBg: #FDE047`, `brandDeep: #1C1917`).
2. **Zero Inline Styles (`react-native/no-inline-styles`):** Put static layout properties inside `StyleSheet.create(...)` and apply only dynamic theme colors inline.
3. **Hermetic Timers (`.unref()`):** Any `setTimeout` / `setInterval` created in React components/controllers/middleware must call `.unref?.()` when available so Jest and Node test processes exit cleanly.
4. **Unified Media ([AppImage.tsx](file:///Users/ronakjeengar/Desktop/QuickDrop/src/components/AppImage.tsx)):** Render PNGs, `.svg` assets, product SVG art, icons, and remote uploaded/CDN `{ uri }` photos through `AppImage`.
5. **Preserve Test Selectors:** Keep existing `testID` props intact when modifying UI components.

---

## 9. Verification, Testing & CI Commands

Run both mobile and backend verification suites before pushing changes:

### Mobile App Checks (Root)
```bash
npm run typecheck          # tsc --noEmit (0 errors)
npm run lint               # eslint . (0 errors, 0 warnings)
npx jest --watchman=false  # All 5 Jest test suites in __tests__/
```

### Backend & Web Dashboard Checks (`backend/`)
```bash
cd backend
npm run typecheck          # tsc --noEmit
npm run build              # Compile TypeScript + copy schema.sql to dist/
npm test                   # Node test runner executing backend/test/backendApi.test.ts
```

GitHub Actions automatically runs both verification pipelines on every push/PR to `main` via [ci.yml](file:///Users/ronakjeengar/Desktop/QuickDrop/.github/workflows/ci.yml).
