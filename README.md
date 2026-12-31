# Manthan Workforce — Website and Employee Management System

React (Vite) frontend in `emp-management/`, Express + MySQL/MariaDB backend in `backend/`.

## Features

- Public website: company page at `/` and a service request form at `/request`. Staff sign in at `/login`.
- Admin: review customer requests and forward them to an employee as a task, or reject them.
- Admin: create/assign tasks, attach files/links, view all tasks, check employee workload, manage employee accounts.
- Employee: view assigned tasks, filter, mark completed/failed, receive notifications.
- JWT auth with `admin`/`employee` roles and protected routes.
- Bcrypt password hashes, login rate limiting, and authorized attachment downloads.

## Project structure

```text
backend/                  Express API
  database/
    schema.sql            all tables (applied by db:setup)
    employee_columns.sql  adds employee detail columns to older databases
  scripts/                database setup, migration, and password commands
  src/
    index.js              app setup and route registration
    config/               MySQL connection settings
    routes/               URL -> controller mapping
    controllers/          request handling and database queries
    middleware/           login check, rate limit, file uploads
    utils/                passwords.js (all hashing), validation, safe error logging
  index.js                entry point used by npm start
emp-management/           React frontend
  src/
    components/
      Login.jsx
      website/            public home page and request form
      admin/              admin dashboard, requests, task form, employees
      employee/           employee dashboard, task list, notifications
      shared/             used by both dashboards
    api/                  all backend calls
    context/              login session
    constants/            siteContent.js holds all website text
    css/ hooks/ utils/
  netlify.toml            Netlify settings
render.yaml               Render backend settings
```

## Local setup

You need Node.js 22 (at least 20.19) and MySQL/MariaDB. Start MySQL, then:

```bash
cd backend
cp .env.example .env
npm install
```

Edit `backend/.env`. Set the `DB_*` values, a long random `JWT_SECRET`, and `ADMIN_PASSWORD`, `EMPLOYEE1_PASSWORD`, and `EMPLOYEE2_PASSWORD` to your own values (at most 72 bytes each). Emails and names can also be overridden there. No real passwords are stored in the repo.

```bash
npm run db:setup
npm run dev
```

`db:setup` creates the database named in `DB_NAME`, all tables, and the three accounts. On a database that already has users it only creates missing tables and keeps all existing data. Check the API at `http://localhost:5000/api/health`.

For an older database, run `npm run db:employees` from `backend/` to add the employee detail columns without touching users, tasks, or notifications.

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

Open `http://localhost:5173/login` and log in with an email/password pair you set in `backend/.env`.

## Public website

- Edit all text, services, and contact details in `emp-management/src/constants/siteContent.js`. Empty values are hidden on the live site; `npm run dev` shows a reminder of what is missing.
- Put images in `emp-management/public/company/` and use paths like `/company/logo.svg`. Everything there is public.
- Request statuses follow the linked task: forwarding makes a request Assigned, and completing the task makes it Completed. If the task fails or is deleted before completion, the request becomes New again.
- Each visitor can send 5 requests per hour. Change it with `SERVICE_REQUEST_LIMIT`.

**Existing databases:** run `npm run db:setup` once from `backend/` to add the `service_requests` table. Existing data is kept.

## Password management

All hashing goes through `backend/src/utils/passwords.js` (bcryptjs, 12 rounds). Run these from `backend/`:

- `npm run db:hash-passwords` converts every remaining plain-text password to a bcrypt hash. Users keep their current passwords, hashed rows are skipped, only `users.password` is written, and it is safe to run again.
- `npm run db:fix-passwords` **resets** the three `ADMIN_*`, `EMPLOYEE1_*`, and `EMPLOYEE2_*` accounts to the passwords in the environment. Use it only when you want to change them.

Back up the database before converting passwords, and keep the file outside the project and private:

```bash
mysqldump --single-transaction -h DB_HOST -P DB_PORT -u DB_USER -p DB_NAME > ~/ems-backup.sql
npm run db:hash-passwords
```

A remaining plain-text password is also upgraded on the user's next successful login. Once `db:hash-passwords` reports `0 user(s) hashed` and no skipped IDs, that fallback can be removed: `upgradeLegacyPassword` in `auth.controller.js` and the plain-text comparison in `passwords.js`.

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
npm run db:reset          # destructive: deletes the whole database
npm run db:hash-passwords
npm run db:fix-passwords
npm run db:employees      # additive: employee detail columns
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
| POST | `/api/tasks` | Admin | Create task; `requestId` forwards a service request |
| DELETE | `/api/tasks/:id` | Admin | Permanently delete a task and its attachments |
| PATCH | `/api/tasks/:id/status` | Employee | Mark task completed/failed |
| POST | `/api/requests` | Public | Send a service request (rate limited) |
| GET | `/api/requests` | Admin | All service requests |
| PATCH | `/api/requests/:id/status` | Admin | Reject or reopen a request |
| GET | `/api/users/employees` | Admin | Employee list (active and deactivated) |
| GET | `/api/users/employees/:id` | Admin | Employee details |
| POST | `/api/users/employees` | Admin | Add employee with temporary password |
| PUT | `/api/users/employees/:id` | Admin | Update name, phone, and designation |
| PATCH | `/api/users/employees/:id/status` | Admin | Deactivate or reactivate account |
| DELETE | `/api/users/employees/:id` | Admin | Permanently delete employee; needs `?deleteTasks=true` if they have tasks |
| GET | `/api/users/employees/:id/workload` | Admin | Active task count |
| GET | `/api/notifications` | Auth | Notifications |
| PATCH | `/api/notifications/read` | Auth | Mark notifications read |

Protected routes require `Authorization: Bearer <token>`.

## Deployment

Frontend: build command `npm run build`, publish `dist`, set `VITE_API_URL` to the backend URL (`emp-management/netlify.toml` already configures Netlify SPA routing). On a Render static site, add a rewrite rule from `/*` to `/index.html`, so links such as `/request` open directly.

Backend: root directory `backend`, build `npm install`, start `npm start`, and set every variable from `backend/.env.example` in the host's environment dashboard. `render.yaml` documents the Render setup.

## Troubleshooting

- `ECONNREFUSED`: start MySQL or check the `DB_*` values.
- `Cannot reach API`: confirm the backend is running and `VITE_API_URL` is correct, then restart Vite.
- CORS error: add your frontend origin to `CLIENT_URL` (comma-separated) and restart the backend.
- Attachments not showing: log in again if the session expired.
- Too many login attempts: wait for the configured window or raise `LOGIN_RATE_LIMIT`.

## Author

**Krishna Gupta**: [Portfolio](https://krishnaguptadev.netlify.app/) · [LinkedIn](https://www.linkedin.com/in/krishna-gupta-169a02370/) · guptakrishnadhananjay@gmail.com
