# System Design

The Society Maintenance Tracker is a React/Vite client backed by an Express REST API and PostgreSQL through Prisma. The client handles role-aware navigation and user experience, while the backend enforces all security and business rules.

## 1. Complaint history model

Complaints store the current state for fast listing, while `ComplaintHistory` stores the audit trail. Each complaint gets an initial `OPEN` history row when created. Every status update writes a new immutable history row with `previousStatus`, `status`, `actorId`, `note`, and `createdAt`. The complaint update and history insert run in one Prisma transaction so the current complaint state cannot drift from its timeline.

## 2. Overdue detection

Overdue logic lives in `overdueService`, not in the frontend. The threshold comes from `SystemSetting.overdueThresholdDays`, falling back to the environment default. Before complaint lists and dashboard stats are returned, the service refreshes unresolved complaints older than the threshold to `isOverdue = true` and clears overdue for resolved or still-fresh complaints. Resolved complaints are never overdue.

## 3. Photo handling

Complaint photos are accepted through Multer memory upload with image-only and size validation. The backend uploads the image to Cloudinary and stores only `photoUrl` and `photoPublicId` in PostgreSQL. This keeps binary image data out of the database and allows storage providers to be swapped by changing `cloudinary.service.ts`.

## 4. Notification flow

Email is isolated in `email.service.ts`. Status changes trigger an email to the resident with previous status, new status, complaint text, and actor name. Important notices trigger an email to all residents; ordinary notices do not. Email failures are logged and swallowed so a temporary provider outage does not roll back the main application action.

Authentication uses JWTs signed by the API and bcrypt password hashes. Public registration always creates `RESIDENT`; admins are seeded or created through secure operational processes. Backend middleware authenticates every protected request and role middleware blocks resident access to admin APIs.

The API returns consistent JSON envelopes and validates request bodies with Zod. Swagger is exposed at `/api/docs`. Deployment is designed for Vercel frontend, Render/Railway backend, managed PostgreSQL, Cloudinary image storage, and Resend email.
