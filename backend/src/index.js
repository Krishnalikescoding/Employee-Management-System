import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import pool from './config/db.js'
import { logError } from './utils/logError.js'
import authRoutes from './routes/auth.routes.js'
import attachmentsRoutes from './routes/attachments.routes.js'
import requestsRoutes from './routes/requests.routes.js'
import tasksRoutes from './routes/tasks.routes.js'
import usersRoutes from './routes/users.routes.js'
import notificationsRoutes from './routes/notifications.routes.js'

// Starts the API: security settings first, then the routes, then the error handler.
dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Render puts one proxy in front of the app. This gives the rate limiters the visitor's real IP.
app.set('trust proxy', 1)

// Websites allowed to call this API from a browser: the staff app and the customer website.
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173,http://localhost:5174')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean)

app.use(
  cors({
    origin(origin, callback) {
      // Requests without an origin do not come from another website (e.g. health checks, curl).
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true)
      } else {
        callback(new Error(`CORS blocked for origin: ${origin}`))
      }
    },
  })
)
app.use(express.json())

app.get('/', (_req, res) => {
  res.json({
    message: 'Employee Management API is running',
    health: '/api/health',
    login: 'POST /api/auth/login',
    frontend: process.env.CLIENT_URL || 'http://localhost:5173',
  })
})

// Open this address to check that the server and the database are both working.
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

app.use('/api/auth', authRoutes)
app.use('/api/attachments', attachmentsRoutes)
app.use('/api/requests', requestsRoutes)
app.use('/api/tasks', tasksRoutes)
app.use('/api/users', usersRoutes)
app.use('/api/notifications', notificationsRoutes)

// Catches errors the routes did not handle. Express needs all four parameters, and it must come last.
app.use((err, _req, res, _next) => {
  // The parser error contains the raw request body (possibly a password), so it is not logged.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON in request body' })
  }

  logError('Unhandled error:', err)
  res.status(500).json({ message: 'Internal server error' })
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`API server listening on port ${PORT}`)
})
