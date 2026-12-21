# Setup Guide (Local Development)

Frontend: React + Vite in `emp-management/`. Backend: Express + MySQL/MariaDB in `backend/`.

## 1. Prerequisites

- Node.js 18+
- MySQL/MariaDB running on `localhost:3306` (or configure `DB_HOST`/`DB_PORT`)

## 2. Backend

```bash
cd backend
cp .env.example .env
npm install
```

Edit `backend/.env`:

- DB settings: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- Auth: `JWT_SECRET`, `JWT_EXPIRES_IN`
- Login limit: `LOGIN_RATE_LIMIT`, `LOGIN_RATE_WINDOW_MS`
- Seed/reset passwords: `ADMIN_PASSWORD`, `EMPLOYEE1_PASSWORD`, `EMPLOYEE2_PASSWORD`
- Optional seed overrides: `ADMIN_EMAIL`, `ADMIN_NAME`, `EMPLOYEE1_EMAIL`, `EMPLOYEE1_NAME`, `EMPLOYEE2_EMAIL`, `EMPLOYEE2_NAME`
- Frontend origins: `CLIENT_URL` (comma-separated)

Use long random values for real passwords and JWT secrets. Do not commit `backend/.env`.

Create the schema and seed users:

```bash
npm run db:setup
```

This stores bcrypt hashes generated from the password variables above. If you already have plain-text passwords, run this instead to preserve all tasks:

```bash
npm run db:hash-passwords
```

Do not run `npm run db:migrate` on a database with tasks you want to keep; it drops task tables.

Start the API:

```bash
npm run dev
```

Health check: `http://localhost:5000/api/health`.

## 3. Frontend

```bash
cd emp-management
cp .env.example .env
npm install
npm run dev
```

`emp-management/.env`:

```env
VITE_API_URL=http://localhost:5000
```

Open `http://localhost:5173` and sign in with an email/password pair configured in `backend/.env`.

## 4. Password commands

From `backend/`:

```bash
npm run db:hash-passwords  # convert all legacy plain-text passwords in place
npm run db:fix-passwords   # reset the three configured seed accounts from env vars
```

Both commands only write to `users.password`; tasks and attachments are untouched, and no passwords are printed.

## 5. Deployed app

Set `ADMIN_PASSWORD`, `EMPLOYEE1_PASSWORD`, `EMPLOYEE2_PASSWORD` (plus the matching `*_EMAIL` values if changed) and `JWT_SECRET`, `DB_*`, `CLIENT_URL` in your host's environment dashboard, for example Render -> your backend service -> Environment. Redeploy, then run `npm run db:fix-passwords` from the service shell (or a one-off job with the same env vars). Users log in again with the new values.

If you only need to convert existing plain-text rows without changing credentials, run `npm run db:hash-passwords` instead.

## Troubleshooting

- `ECONNREFUSED`: start MySQL or check `DB_HOST`/`DB_PORT`/`DB_USER`/`DB_PASSWORD`.
- `Cannot reach API`: confirm the backend is running and `VITE_API_URL` is correct, then restart Vite.
- CORS error: add your frontend origin to `CLIENT_URL` and restart the backend.
- Attachments not showing: the browser no longer uses `/uploads/...`; they are fetched from `/api/attachments/:id` with the signed-in token, so log in again if the session expired.
- Too many login attempts: wait for the configured window or raise `LOGIN_RATE_LIMIT`.
