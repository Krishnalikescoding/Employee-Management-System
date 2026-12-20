# Manthan Workforce — Employee Management System

A full-stack employee task management platform for **Manthan Infotech**. Admins create and assign work; employees track and update tasks from a responsive dashboard.

Built with **React (Vite)**, **Node.js/Express**, and **MySQL**.

## Features

### Admin
- Create and assign tasks to employees
- Set priority, status, due date/time, category tag, and estimated completion
- Attach files and reference links to tasks
- View all tasks across the team
- Check employee workload before assigning

### Employee
- View assigned tasks with priority/status badges
- Filter tasks by priority and status
- Mark tasks as **completed** or **failed**
- In-app notification banner for new assignments and reminders

### Platform
- JWT authentication with role-based access (`admin` / `employee`)
- Protected routes (`/admin`, `/employee`)
- Optional “stay signed in” (localStorage vs sessionStorage)
- REST API with MySQL persistence

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, React Router, Tailwind CSS 4 |
| Backend | Node.js, Express 4, JWT, Multer, mysql2 |
| Database | MySQL (XAMPP/MySQL Workbench/standalone) |

## Project Structure

```text
Employee-Management-System/
├── backend/                 # Express API + DB scripts/SQL
│   ├── database/            # Schema + migrations
│   ├── scripts/             # db:setup / db:reset / db:migrate / db:fix-passwords
│   ├── src/                 # API source (routes, controllers, middleware)
│   ├── .env.example
│   └── package.json
├── emp-management/          # React frontend (Vite)
│   ├── src/
│   ├── .env.example
│   └── package.json
├── README.md
└── SETUP.md
```

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MySQL](https://www.mysql.com/) running locally (XAMPP or standalone)
- Git

## Quick Start (Local)

### 1. Clone and start MySQL

```bash
git clone <your-repo-url>
cd Employee-Management-System
```

Start MySQL (e.g. XAMPP Control Panel -> Start **MySQL**).

### 2. Configure backend

```bash
cd backend
cp .env.example .env
npm install
```

Default `.env` works with XAMPP (`root` user, empty password). Update `DB_PASSWORD`/`JWT_SECRET` as needed.

### 3. Create database (first time)

```bash
npm run db:setup
npm run db:migrate
```

- `db:setup` creates `employee_management` and seeds demo users.
- `db:migrate` creates/updates task, attachment, and notification tables.

### 4. Start backend API

```bash
npm run dev
```

API: `http://localhost:5000`  
Health check: `http://localhost:5000/api/health` (should return DB connected)

### 5. Configure and start frontend

Open a second terminal:

```bash
cd emp-management
cp .env.example .env
npm install
npm run dev
```

Frontend: `http://localhost:5173`

`emp-management/.env` should point to the local backend:

```env
VITE_API_URL=http://localhost:5000
```

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@gmail.com` | `mi@123` |
| Employee | `empganesh@gmail.com` | `emp1@123` |
| Employee | `empsaurav@gmail.com` | `emp2@123` |

- Admin dashboard: `/admin`
- Employee dashboard: `/employee`

## Useful Commands

### Backend (`backend/`)
- `npm run dev` — start API with watch mode
- `npm start` — start API
- `npm run db:setup` — create DB + seed demo users
- `npm run db:reset` — drop and recreate DB
- `npm run db:migrate` — apply task schema migration
- `npm run db:fix-passwords` — reset demo passwords

### Frontend (`emp-management/`)
- `npm run dev` — start Vite dev server
- `npm run build` — production build
- `npm run preview` — preview production build
- `npm run lint` — run ESLint

## API Overview

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/health` | Public | API + DB health |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/auth/me` | Auth | Current user |
| GET | `/api/tasks/my` | Employee | Tasks assigned to current employee |
| GET | `/api/tasks/all` | Admin | All tasks |
| POST | `/api/tasks` | Admin | Create task (supports file uploads) |
| PATCH | `/api/tasks/:id/status` | Employee | Mark task `completed` / `failed` |
| GET | `/api/users/employees` | Admin | Employee list for assignment |
| GET | `/api/users/employees/:id/workload` | Admin | Active task count for employee |
| GET | `/api/notifications` | Auth | Notifications/reminders |
| PATCH | `/api/notifications/read` | Auth | Mark notifications as read |

Protected routes require: `Authorization: Bearer <token>`

## Notes

- This repo currently uses the **Node/Express backend** in `backend/` (no Java/Tomcat backend in this repository).
- Uploaded task files are stored locally in `backend/uploads/` (gitignored) and served at `/uploads/...`.
- Passwords are stored as plain text for demo/learning only. Do not use this auth approach in production.

## Deployment

### Frontend (Netlify/Vercel/static host)
- Build command: `npm run build`
- Publish directory: `dist`
- Set `VITE_API_URL` to your deployed backend URL

### Backend (Render/Railway/VM)
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Set env vars from `backend/.env.example` (`DB_*`, `JWT_SECRET`, `CLIENT_URL`, etc.)
