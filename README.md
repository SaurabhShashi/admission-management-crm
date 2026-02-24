# Admission Management CRM

A web-based Admission Management and CRM system built for managing the complete student admission lifecycle — from seat configuration to final confirmation.

## Live Demo

- **Frontend:** [admission-management-crm.vercel.app](https://admission-management-crm.vercel.app)
- **API:** [admission-management-crm-1.onrender.com](https://admission-management-crm-1.onrender.com/api/health)

## What it does

- **Master Data Setup** — manage institutions, campuses, departments, and programs
- **Seat Matrix** — configure total intake and quota-wise seat distribution per academic year
- **Applicant Management** — register applicants, track documents, assign quota and program
- **Seat Allocation** — allocate or revoke seats with real-time availability checks and quota enforcement
- **Admission Confirmation** — confirm admissions and record fee payment details
- **Dashboard** — overview of seat utilization, allocation status, and pending confirmations

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 17 |
| Backend | Node.js + Express |
| Database | SQLite (via sql.js) |
| Hosting | Vercel (frontend) + Render (backend) |

## Project Structure

```
admission-management-crm/
├── frontend/          # Angular app
│   └── src/app/
│       ├── core/      # Services, interceptors
│       └── features/  # Masters, Seat Matrix, Applicants, etc.
├── backend/           # Express REST API
│   └── src/
│       ├── routes/    # API route handlers
│       ├── db.js      # SQLite setup and query helpers
│       └── seed.js    # Initial seed data
└── data/              # SQLite database file (gitignored)
```

## Running Locally

**Backend**
```bash
cd backend
npm install
npm run dev       # runs on http://localhost:3000
```

**Frontend**
```bash
cd frontend
npm install
ng serve          # runs on http://localhost:4200
```

The Angular dev server proxies all `/api` calls to `localhost:3000` via `proxy.conf.json`.

## Deployment

- **Frontend** is deployed on Vercel. All `/api/*` requests are rewritten to the Render backend via `vercel.json`.
- **Backend** is deployed on Render. Environment variables (`ALLOWED_ORIGIN`, `PORT`) are configured through the Render dashboard.