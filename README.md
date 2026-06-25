# NaukriHub — Job Portal

A full-stack job portal built with **Next.js 16** (App Router), **MongoDB** (Mongoose), and role-based access for **job seekers**, **employers**, and **admins**. Employers post jobs that go through admin moderation; seekers browse, save, and apply (with resume upload). The codebase includes **subscription tiers**, **featured job boosts** (Razorpay), **in-app notifications**, **skill match scoring**, **Socket.io chat** (same-origin custom server), **Cloudinary** resumes, and validation helpers (**Zod**).

---

## Table of contents

- [High-level workflow](#high-level-workflow)
- [User roles](#user-roles)
- [Job lifecycle](#job-lifecycle)
- [Application lifecycle](#application-lifecycle)
- [Authentication flow](#authentication-flow)
- [Tech stack](#tech-stack)
- [SaaS & monetization](#saas--monetization)
- [Project structure](#project-structure)
- [Environment variables](#environment-variables)
- [Getting started](#getting-started)
- [API overview](#api-overview)

---

## High-level workflow

```mermaid
flowchart TB
  subgraph Public
    Home[Home /]
    JobsList[/jobs]
    JobDetail[/jobs/:id]
  end

  subgraph Auth
    Register[/register]
    Login[/login]
    JWT[JWT in httpOnly cookie]
  end

  subgraph Seeker["Job seeker /seeker/*"]
    SProfile[Profile + resume]
    SApply[Apply to job]
    SSaved[Saved jobs]
    SApps[My applications]
  end

  subgraph Employer["Employer /employer/*"]
    ECompany[Company profile]
    EPost[Create / edit job]
    EApps[Review applicants]
    EPay[Subscription / Razorpay]
  end

  subgraph Admin["Admin /admin/*"]
    AMod[Moderate jobs]
    ACat[Categories]
    AUsers[Users]
    APay[Payments]
  end

  Home --> JobsList --> JobDetail
  Register --> JWT
  Login --> JWT
  JWT --> Seeker
  JWT --> Employer
  JWT --> Admin

  SProfile --> SApply
  JobDetail --> SApply

  ECompany --> EPost
  EPost -->|pending_review| AMod
  AMod -->|published| JobsList
  EPost --> EApps
  SApply --> EApps

  EPay --> APay
```

### Typical journeys

| Actor | Steps |
|--------|--------|
| **Visitor** | Lands on home → browses categories and featured jobs → opens `/jobs` with filters → views job detail. |
| **Job seeker** | Registers as `job_seeker` → completes profile and uploads resume (Cloudinary) → applies to published jobs → tracks applications and saved jobs. |
| **Employer** | Registers as `employer` → creates company profile → posts job (draft or submit for review) → reviews applicants and updates status → optional subscription payment via Razorpay. |
| **Admin** | Logs in (bootstrap via setup endpoint) → approves/rejects/closes jobs → manages categories and users → views analytics and payments. |

---

## User roles

| Role | Route prefix | Middleware |
|------|----------------|------------|
| `job_seeker` | `/seeker/*` | Redirects to `/login?role=seeker` if missing or wrong role |
| `employer` | `/employer/*` | Redirects to `/login?role=employer` |
| `admin` | `/admin/*` | Redirects to `/login?role=admin` |

Public routes (`/`, `/jobs`, `/jobs/[id]`, `/login`, `/register`) do not require login. Protected API routes use `requireAuth()` in `lib/api-helpers.ts` with optional role checks.

---

## Job lifecycle

Jobs are owned by an employer and linked to their **Company** and optional **Category**.

```mermaid
stateDiagram-v2
  [*] --> draft: Save as draft
  [*] --> pending_review: Submit for review
  draft --> pending_review: Submit
  pending_review --> published: Admin approves
  pending_review --> rejected: Admin rejects
  published --> closed: Admin or close action
  rejected --> [*]
  closed --> [*]
```

| Status | Visible on public job board |
|--------|------------------------------|
| `draft` | No (employer only) |
| `pending_review` | No |
| `published` | Yes (`/jobs`, home) |
| `rejected` | No |
| `closed` | No |

- **Create:** `POST /api/employer/jobs` — requires company profile; default status is `pending_review` (or `draft` if requested).
- **Moderate:** `PATCH /api/admin/jobs/[id]` — actions: `approve`, `reject`, `close`.
- **List:** `GET /api/jobs` — public sees `published` only; employers can pass `mine=1`; admins can pass `all=1`.

---

## Application lifecycle

```mermaid
sequenceDiagram
  participant S as Job seeker
  participant API as POST /api/jobs/:id/apply
  participant DB as Application
  participant E as Employer

  S->>API: Apply (requires resume on profile)
  API->>DB: status = applied
  Note over API,DB: Unique index on jobId + seekerId
  E->>DB: PATCH applicant status
  Note over E,DB: shortlisted | rejected | interview_scheduled
```

| Application status | Set by |
|--------------------|--------|
| `applied` | System on apply |
| `shortlisted` | Employer |
| `rejected` | Employer |
| `interview_scheduled` | Employer (optional `interviewAt`, `interviewNotes`) |

**Chat** (`GET/POST /api/chat?jobId=…`): seeker ↔ employer messaging is allowed only if the seeker has applied to that job (employer can message applicants).

---

## Authentication flow

1. **Register** (`POST /api/auth/register`) — roles: `job_seeker` or `employer` only (not `admin`).
2. **Login** (`POST /api/auth/login`) — bcrypt password check; inactive users are rejected.
3. **Session** — JWT signed with `JWT_SECRET`, stored in httpOnly cookie `jobportal_token` (7 days).
4. **Client state** — `Providers` calls `GET /api/auth/me` on load; Zustand `authStore` holds the current user.
5. **Edge protection** — `middleware.ts` guards `/seeker`, `/employer`, `/admin` using `jose` JWT verify.
6. **Logout** — `POST /api/auth/logout` clears the cookie.
7. **First admin** — `POST /api/auth/setup-admin` with `ADMIN_SETUP_SECRET` (one-time bootstrap; fails if an admin already exists).

---

## Tech stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router), React 19 |
| Database | MongoDB + Mongoose |
| Auth | JWT (`jsonwebtoken` / `jose`), bcryptjs, httpOnly cookies |
| Forms / UI | react-hook-form, Tailwind CSS 4, lucide-react, react-hot-toast |
| Rich text | TipTap (job descriptions) |
| Files | Cloudinary (resumes, category images) |
| Payments | Razorpay (subscriptions + featured job checkout) |
| Realtime | Socket.io on the same HTTP server as Next (`server/next-with-socket.ts`) |

---

## SaaS & monetization

### Subscriptions (employers)

| Plan | Active job cap | Notes |
|------|------------------|--------|
| `free` (default) | 2 | Counts jobs in `draft`, `pending_review`, or `published`. |
| `pro` | 20 | Purchased via Razorpay; duration configurable (`SUBSCRIPTION_PRO_DURATION_DAYS`). |
| `premium` | Unlimited | Same as pro but no cap. |

- **Enforcement:** `POST /api/employer/jobs` calls `assertEmployerCanCreateJob` (`services/subscription.service.ts`). Expired `subscriptionExpiresAt` downgrades effective plan to `free`.
- **Upgrade UI:** `/employer/subscription` — creates a Razorpay order with `purchaseKind: "subscription"`; `POST /api/razorpay/verify` updates the user document.

### Featured jobs

- Job fields: `isFeatured` (boolean), `featuredExpiry` (Date).
- **Checkout:** `POST /api/razorpay/create-order` with `{ purchaseKind: "featured_job", jobId, featuredDays? }` (employer-owned job, status `published` or `pending_review`). Verification sets `isFeatured` and `featuredExpiry`.
- **Listing order:** `expireStaleFeaturedJobs` runs on home + `GET /api/jobs`, then results sort by `isFeatured`, `featuredExpiry`, `createdAt`.
- **Daily price:** `FEATURED_JOB_DAILY_PAISE` (see `lib/plans.ts`).

### Notifications

- Model: `Notification` (`userId`, `message`, `type`, `isRead`, `meta`).
- Created when a seeker applies (`application_received`) and when an employer changes application status (`application_status`).
- **APIs:** `GET /api/notifications`, `POST /api/notifications/read`, `GET /api/notifications/unread-count`.
- **UI:** `NotificationsBell` in the navbar (polling unread count).

### Skill match (no external AI)

- `GET /api/jobs/[id]/match` (job seeker only) compares `Job.requiredSkills` with `JobSeekerProfile.skills` using normalized sets (`services/job-match.service.ts`).
- **UI:** `JobSkillMatch` on the public job detail page.

### Real-time chat

- **Server:** `server/next-with-socket.ts` attaches Socket.io to the same Node HTTP server as Next so the `jobportal_token` cookie is available on the handshake (`server/socket-handlers.ts`).
- **Events:** `chat:join`, `chat:message`, `chat:typing` — rooms are `thread:<jobId>:<sorted user ids>`.
- **Rules:** Same as REST `assertChatThreadAccess` — seeker must have applied; employer only talks to applicants.
- **Client example:** `components/jobs/JobChatPanel.tsx` (job detail, seeker side). REST `POST /api/chat` still persists and broadcasts when the Socket server is running.

### Dev scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Next + Socket.io on port 3000 (`tsx server/next-with-socket.ts`). |
| `npm run dev:next-only` | Classic `next dev` (no Socket.io). |
| `npm run start` | Production-style run with Socket.io. |

### Optional env tuning

```env
FEATURED_JOB_DAILY_PAISE=50000
SUBSCRIPTION_PRO_AMOUNT_PAISE=99900
SUBSCRIPTION_PREMIUM_AMOUNT_PAISE=299900
SUBSCRIPTION_PRO_DURATION_DAYS=30
SUBSCRIPTION_PREMIUM_DURATION_DAYS=30
```

`NEXT_PUBLIC_SOCKET_URL` is no longer required for chat when using the integrated server (same origin).

---

```
my-app/
├── app/
│   ├── page.tsx                 # Home (categories + popular jobs)
│   ├── jobs/                    # Public job listing & detail
│   ├── login/ register/         # Auth pages
│   ├── seeker/                  # Dashboard, profile, applications, saved
│   ├── employer/                # Dashboard, company, jobs, applicants, subscription
│   ├── admin/                   # Analytics, job moderation, users, categories, payments
│   └── api/                     # Route handlers (auth, jobs, seeker, employer, admin, razorpay, chat)
├── components/                  # Navbar, Footer, HomeView, RichTextEditor, etc.
├── models/                      # User, Job, Company, Application, Category, Payment, Notification, ...
├── lib/                         # db, auth, jwt, validation, plans, api-response, socket-registry, cloudinary
├── services/                    # subscription, featured jobs, notifications, job match, chat access
├── server/                      # next-with-socket.ts, socket-handlers.ts
├── store/authStore.ts           # Client auth state (Zustand)
├── middleware.ts                # Role-based route guards
└── types/index.ts               # Shared TypeScript types
```

---

## Environment variables

Create `.env.local` in the project root:

```env
# Required
MONGODB_URI=mongodb://127.0.0.1:27017/naukrihub
JWT_SECRET=your-long-random-secret

# App URL (metadata, links)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Admin bootstrap (optional, remove after first admin)
ADMIN_SETUP_SECRET=one-time-secret-for-setup-admin

# Cloudinary — resume upload (seeker)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Razorpay — subscriptions & featured jobs
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
NEXT_PUBLIC_RAZORPAY_KEY_ID=

# Optional — override default paise amounts / durations (see lib/plans.ts)
FEATURED_JOB_DAILY_PAISE=
SUBSCRIPTION_PRO_AMOUNT_PAISE=
SUBSCRIPTION_PREMIUM_AMOUNT_PAISE=
SUBSCRIPTION_PRO_DURATION_DAYS=
SUBSCRIPTION_PREMIUM_DURATION_DAYS=
```

Without `JWT_SECRET`, middleware skips auth checks (development only — set the secret for real protection).

---

## Getting started

### Prerequisites

- Node.js 18+
- MongoDB running locally or Atlas connection string

### Seed demo data (optional)

Populate categories, employers, published jobs, seekers, and sample applications:

```bash
npm run seed
```

Re-run from scratch (removes only `@demo.naukrihub.local` accounts):

```bash
npm run seed:reset
```

All demo logins use password **`Demo@12345`** (e.g. `priya.sharma@demo.naukrihub.local`, `technova@demo.naukrihub.local`).

### Install and run

```bash
npm install
npm run dev
```

This starts **Next.js + Socket.io** on [http://localhost:3000](http://localhost:3000) (same port, httpOnly cookies work for chat).

Use `npm run dev:next-only` if you only need the classic Next dev server without WebSockets.

### Bootstrap admin (first time)

```bash
curl -X POST http://localhost:3000/api/auth/setup-admin \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@example.com\",\"password\":\"secure-password\",\"name\":\"Admin\",\"setupSecret\":\"YOUR_ADMIN_SETUP_SECRET\"}"
```

Then log in at `/login?role=admin`.

### Other scripts

```bash
npm run build   # Production build
npm run start   # Next + Socket.io (production)
npm run dev:next-only
npm run lint    # ESLint
```

---

## API overview

| Area | Endpoints (representative) |
|------|----------------------------|
| **Auth** | `POST /api/auth/register`, `login`, `logout`, `setup-admin` · `GET /api/auth/me` |
| **Jobs (public)** | `GET /api/jobs` (pagination `meta.pagination`) · `GET /api/jobs/[id]` · `GET /api/jobs/[id]/match` · `GET /api/jobs/[id]/application-status` · `POST /api/jobs/[id]/apply` |
| **Seeker** | `GET/PATCH /api/seeker/profile` · `POST /api/seeker/resume` · saved jobs · applications |
| **Employer** | `GET/POST /api/employer/jobs` (plan limits) · `GET/PATCH /api/employer/jobs/[id]` · applicants · company · dashboard |
| **Admin** | `GET /api/admin/analytics` · jobs/users/payments/categories CRUD and moderation |
| **Payments** | `POST /api/razorpay/create-order` (`purchaseKind`: `subscription` or `featured_job`) · `POST /api/razorpay/verify` |
| **Notifications** | `GET /api/notifications` · `POST /api/notifications/read` · `GET /api/notifications/unread-count` |
| **Chat** | `GET/POST /api/chat?jobId=&peerUserId=` (threaded) + Socket.io events `chat:join`, `chat:message`, `chat:typing` |
| **Categories** | `GET /api/categories` (public) · admin upload/management |

All authenticated routes expect the `jobportal_token` cookie (`credentials: "include"` from the browser).

---

## Data models (MongoDB)

| Model | Purpose |
|-------|---------|
| `User` | email, passwordHash, name, role, isActive, `subscriptionPlan`, `subscriptionExpiresAt` |
| `Company` | one per employer (ownerId) |
| `Job` | listing + `isFeatured`, `featuredExpiry`, moderation status |
| `Category` | browse/filter taxonomy with optional images |
| `JobSeekerProfile` | skills, education, resume URL (Cloudinary) |
| `Application` | job + seeker, status pipeline |
| `SavedJob` | seeker bookmarks |
| `Payment` | Razorpay + `purchaseKind` (`subscription`, `featured_job`, or `legacy`), optional `jobId` |
| `ChatMessage` | per-job DM between seeker and employer |
| `Notification` | user inbox rows (`type`, `isRead`, `meta`) |

---

## License

Private project (`"private": true` in `package.json`). Adjust licensing as needed for your deployment.
# jobhiringpoint
# jobhiringpoint
# jobhiringpoint
# jobhiringpoint
