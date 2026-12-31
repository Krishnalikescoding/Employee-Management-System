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

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.set('trust proxy', 1)

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173,http://localhost:5174')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean)

app.use(
  cors({
    origin(origin, callback) {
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
