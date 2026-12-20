import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import pool from './config/db.js'
import authRoutes from './routes/auth.routes.js'
import tasksRoutes from './routes/tasks.routes.js'
import usersRoutes from './routes/users.routes.js'
import notificationsRoutes from './routes/notifications.routes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Load environment variables from backend/.env before reading process.env.
dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// CLIENT_URL supports a comma-separated list (e.g. local + deployed frontend).
const allowedOrigins = (
  process.env.CLIENT_URL ||
  'http://localhost:5173'
)
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser tools (no Origin header) and configured frontend origins.
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true)
      } else {
        callback(new Error(`CORS blocked for origin: ${origin}`))
      }
    },
  })
)
// Parse JSON request bodies for API routes.
app.use(express.json())
// Serve uploaded task files (stored on disk by multer) under /uploads/*.
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')))

// Simple root response so the API base URL is informative in a browser.
app.get('/', (_req, res) => {
  res.json({
    message: 'Employee Management API is running',
    health: '/api/health',
    login: 'POST /api/auth/login',
    frontend: process.env.CLIENT_URL || 'http://localhost:5173',
  })
})

// Health endpoint also verifies database connectivity for deployment checks.
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ status: 'ok', database: 'connected' })
  } catch (error) {
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      message: error.message || error.code || String(error),
    })
  }
})

// Feature routes.
app.use('/api/auth', authRoutes)
app.use('/api/tasks', tasksRoutes)
app.use('/api/users', usersRoutes)
app.use('/api/notifications', notificationsRoutes)

// Fallback error handler to avoid leaking internal details to clients.
app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ message: 'Internal server error' })
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`API server listening on port ${PORT}`)
})
