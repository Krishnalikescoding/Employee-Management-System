# Setup Guide (Local Development)

This project runs as:
- **Frontend:** React + Vite (`emp-management/`)
- **Backend:** Node.js + Express (`backend/`)
- **Database:** MySQL

## 1. Prerequisites

- Node.js 18+ (recommended)
- MySQL running locally
  - XAMPP (easy on Windows), or
  - MySQL Server + MySQL Workbench / CLI

## 2. Start MySQL

Make sure MySQL is running on `localhost:3306`.

If using XAMPP:
- Open XAMPP Control Panel
- Start **MySQL**

## 3. Backend Setup (`backend/`)

```bash
cd backend
cp .env.example .env
npm install
```

Edit `backend/.env` if your MySQL credentials differ.

Default local values:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=employee_management
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

## 4. Create / Migrate Database

From `backend/`:

```bash
npm run db:setup
npm run db:migrate
```

What they do:
- `npm run db:setup` — creates DB and seeds demo users
- `npm run db:migrate` — creates task/attachment/notification tables (and resets old task data)

Useful DB commands:
- `npm run db:reset` — drop and recreate DB from scratch
- `npm run db:fix-passwords` — reset demo account passwords

## 5. Start Backend API

From `backend/`:

```bash
npm run dev
```

Backend runs on: `http://localhost:5000`

Check health:
- `http://localhost:5000/api/health`
- Expected: `{"status":"ok","database":"connected"}`

## 6. Frontend Setup (`emp-management/`)

Open a second terminal:

```bash
cd emp-management
cp .env.example .env
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173`

Make sure `emp-management/.env` contains:

```env
VITE_API_URL=http://localhost:5000
```

## 7. Login (Demo Accounts)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@gmail.com` | `mi@123` |
| Employee | `empganesh@gmail.com` | `emp1@123` |
| Employee | `empsaurav@gmail.com` | `emp2@123` |

## Troubleshooting

### `ECONNREFUSED` / DB connection errors
- MySQL is not running, or port/credentials in `backend/.env` are wrong.
- Start MySQL and verify `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`.

### Frontend shows "Cannot reach API..."
- Backend is not running, or `VITE_API_URL` is wrong.
- Confirm backend is on `http://localhost:5000` and restart `npm run dev` in `emp-management/` after changing `.env`.

### CORS error in browser
- Add your frontend URL to `CLIENT_URL` in `backend/.env` (comma-separated supported), then restart backend.

### Login fails after DB reset / old local DB
- Re-run:
  ```bash
  cd backend
  npm run db:setup
  npm run db:migrate
  ```
- Or reset demo passwords:
  ```bash
  npm run db:fix-passwords
  ```

### File uploads not appearing
- Confirm backend is running (files are served by backend from `backend/uploads/`).
- Check `POST /api/tasks` response in browser devtools/network tab.

## Notes

- The active backend for this repo is `backend/` (Node/Express). There is no `java-backend/` folder in this repository.
- `backend/uploads/` is runtime storage and is gitignored.
