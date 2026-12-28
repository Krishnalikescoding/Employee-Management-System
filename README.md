# Manthan Workforce — Employee Management System

React (Vite) frontend in `emp-management/`, Express + MySQL/MariaDB backend in `backend/`.

## Features

- Admin: create/assign tasks, attach files/links, view all tasks, check employee workload, manage employee accounts.
- Employee: view assigned tasks, filter, mark completed/failed, receive notifications.
- JWT auth with `admin`/`employee` roles and protected routes.
- Bcrypt password hashes, login rate limiting, and authorized attachment downloads.

## Project structure

```text
backend/
  database/   schema and task migration SQL
  scripts/    setup, password, and migration commands
  src/        routes, controllers, middleware, utilities
  index.js    npm start entry point
emp-management/
  src/        React app
  netlify.toml
render.yaml
```

## Local setup

Start MySQL, then:

```bash
cd backend
cp .env.example .env
npm install
```

Edit `backend/.env`. Set `ADMIN_PASSWORD`, `EMPLOYEE1_PASSWORD`, and `EMPLOYEE2_PASSWORD` to your own values. Emails and names can also be overridden there. No real passwords are stored in the repo.

```bash
npm run db:setup
npm run dev
```

Do **not** run `npm run db:migrate` on a database with tasks you want to keep: that script drops and recreates task tables.

For an existing database, run `npm run db:employees` from `backend/` to add the employee detail columns without touching users, tasks, or notifications.

In a second terminal:

```bash
cd emp-management
cp .env.example .env
npm install
npm run dev
```

`emp-management/.env` should contain:

```env
VITE_API_URL=http://localhost:5000
```

Open `http://localhost:5173` and log in with an email/password pair you set in `backend/.env`.

## Password management

- `npm run db:setup` seeds accounts with bcrypt hashes from the `ADMIN_*`, `EMPLOYEE1_*`, and `EMPLOYEE2_*` environment variables.
- `npm run db:fix-passwords` rewrites those three passwords from the same variables.
- `npm run db:hash-passwords` converts existing plain-text passwords in place to bcrypt hashes. It skips already-hashed users and does **not** touch tasks, attachments, or notifications.
- On first successful login, any remaining plain-text password is automatically upgraded to a bcrypt hash.

Run these from `backend/`:

```bash
npm run db:hash-passwords
npm run db:fix-passwords
```

## Changing passwords on the deployed app

For a Render deployment:

1. Open your backend service in the Render dashboard.
2. Go to **Environment** and update `ADMIN_PASSWORD`, `EMPLOYEE1_PASSWORD`, and `EMPLOYEE2_PASSWORD` (and the matching `*_EMAIL` values if needed).
3. Save changes; Render redeploys the service. `JWT_SECRET`, `DB_*`, and `CLIENT_URL` must stay set.
4. Open **Shell** on that service, run `cd backend` only if the shell starts at the repository root, then run `npm run db:fix-passwords` (or `npm run db:hash-passwords` to convert legacy rows without resetting known passwords).
5. Users sign in again with the new credentials. No passwords are printed by the commands.

If your host has no shell, add a one-off job/process with the same environment variables and command, then remove it after it succeeds.

## Security notes

- Login is rate limited: 10 attempts per 15 minutes per IP by default. Tune with `LOGIN_RATE_LIMIT` and `LOGIN_RATE_WINDOW_MS`.
- Uploads accept only pdf, png, jpg/jpeg, gif, webp, doc, docx, txt, and zip with matching MIME types. SVG, HTML, JS, PHP, and unknown types are rejected.
- There is no public `/uploads` route. Files are served by `GET /api/attachments/:id` after JWT authentication; admins and the employee assigned to the task are allowed. The frontend fetches a blob with the Authorization header so `<img>` and file links still work.

## Commands

Backend (`backend/`):

```bash
npm run dev
npm start
npm run db:setup
npm run db:reset
npm run db:hash-passwords
npm run db:fix-passwords
npm run db:employees # additive: employee detail columns
npm run db:migrate   # destructive: drops task tables
```

Frontend (`emp-management/`):

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

## API overview

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/health` | Public | API + DB health |
| POST | `/api/auth/login` | Public | Login and receive JWT (rate limited) |
| GET | `/api/auth/me` | Auth | Current user |
| GET | `/api/attachments/:id` | Admin or assigned employee | Download an attachment |
| GET | `/api/tasks/my` | Employee | Tasks assigned to current employee |
| GET | `/api/tasks/all` | Admin | All tasks |
| POST | `/api/tasks` | Admin | Create task |
| PATCH | `/api/tasks/:id/status` | Employee | Mark task completed/failed |
| GET | `/api/users/employees` | Admin | Employee list (active and deactivated) |
| GET | `/api/users/employees/:id` | Admin | Employee details |
| POST | `/api/users/employees` | Admin | Add employee with temporary password |
| PUT | `/api/users/employees/:id` | Admin | Update name, phone, and designation |
| PATCH | `/api/users/employees/:id/status` | Admin | Deactivate or reactivate account |
| GET | `/api/users/employees/:id/workload` | Admin | Active task count |
| GET | `/api/notifications` | Auth | Notifications |
| PATCH | `/api/notifications/read` | Auth | Mark notifications read |

Protected routes require `Authorization: Bearer <token>`.

## Deployment

Frontend: build command `npm run build`, publish `dist`, set `VITE_API_URL` to the backend URL (`emp-management/netlify.toml` already configures Netlify SPA routing).

Backend: root directory `backend`, build `npm install`, start `npm start`, and set every variable from `backend/.env.example` in the host's environment dashboard. `render.yaml` documents the Render setup.
