# Society Maintenance Tracker

A full-stack apartment society maintenance app for residents and admins. Residents can register, raise complaints with optional photos, track status history, and read notices. Admins can manage all complaints, update priority/status, see overdue work, publish notices, and view dashboard reports.

## Features

- JWT authentication with `RESIDENT` and `ADMIN` roles
- Resident-only complaint creation and resident-scoped complaint access
- Admin complaint filters, priority updates, strict status lifecycle, and status notes
- Immutable complaint history with actor and timestamp
- Configurable overdue detection through `SystemSetting`
- Cloudinary photo upload with no image binaries in PostgreSQL
- Important notice pinning and email notification flow
- Resend-based email abstraction
- Recharts admin dashboard
- Swagger docs at `/api/docs`
- Prisma schema, seed data, Docker PostgreSQL, and deployment-ready env config

## Architecture

React + Vite + Tailwind runs in `client/`. Express + Prisma runs in `server/`. The API talks to PostgreSQL, Cloudinary, and the email provider. The backend is the source of truth for auth, authorization, validation, history, overdue detection, and notification triggers.

## Requirements

- Node.js 20+
- PostgreSQL, or Docker for local PostgreSQL
- Cloudinary account for uploads
- Resend account or compatible transactional email provider

## Installation

```bash
cd society-maintenance-tracker
npm install
cp .env.example server/.env
```

Update `server/.env` with real values. For local database:

```bash
docker compose up -d
npm run prisma:migrate -w server
npm run prisma:seed -w server
```

## Run Locally

```bash
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:4000`  
Swagger: `http://localhost:4000/api/docs`

## Demo Credentials

Local seed creates:

- Admin: `admin@society.local` / `Admin@123`
- Residents: `asha@society.local`, `rohan@society.local`, `meera@society.local` / `Resident@123`

These passwords are only for local development and must be changed before any real deployment.

## Environment Variables

See `.env.example` for all required variables:

- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `CLIENT_URL`
- `PORT`
- `OVERDUE_THRESHOLD_DAYS`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `RESEND_API_KEY`
- `EMAIL_FROM`

## Database Schema Overview

- `User`: residents and admins, unique email, hashed password
- `Complaint`: resident-owned complaint with category, photo URL, priority, status, overdue flag, timestamps
- `ComplaintHistory`: immutable status timeline with previous/current status, actor, note, timestamp
- `Notice`: admin-created society notice with important pinning
- `SystemSetting`: configurable settings such as `overdueThresholdDays`

## API Summary

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/complaints`
- `GET /api/complaints`
- `GET /api/complaints/:id`
- `GET /api/complaints/:id/history`
- `PATCH /api/complaints/:id/priority`
- `PATCH /api/complaints/:id/status`
- `GET /api/notices`
- `POST /api/notices`
- `PATCH /api/notices/:id`
- `DELETE /api/notices/:id`
- `GET /api/dashboard`

All protected routes require `Authorization: Bearer <token>`.

## Testing and Builds

```bash
npm run test
npm run build
```

## Deployment

Frontend deploys to Vercel from `client/`; set `VITE_API_URL` to the deployed API URL. Backend deploys to Render or Railway from `server/`; set all server environment variables and run Prisma migrations against managed PostgreSQL. Cloudinary stores images. Resend sends email.

Deployment is prepared but not completed here because production credentials and hosting access are not available in this workspace.
