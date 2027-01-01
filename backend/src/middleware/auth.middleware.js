import jwt from 'jsonwebtoken'
import pool from '../config/db.js'
import { logError } from '../utils/logError.js'

// Verifies a Bearer JWT, checks the account is still active, and attaches the payload to req.user.
export const authenticate = async (req, res, next) => {
  const header = req.headers.authorization

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' })
  }

  const token = header.split(' ')[1]

  let decoded
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' })
  }

  try {
    // Checked on every request, so deactivating someone takes effect before their token expires.
    const [rows] = await pool.query('SELECT role, is_active FROM users WHERE id = ? LIMIT 1', [
      decoded.id,
    ])

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid or expired token' })
    }

    if (!rows[0].is_active) {
      return res.status(403).json({ message: 'Account is disabled' })
    }

    // Use the role from the database, in case it changed after the token was issued.
    req.user = { ...decoded, role: rows[0].role }
  } catch (error) {
    logError('Authenticate error:', error)
    return res.status(500).json({ message: 'Server error' })
  }

  next()
}

// Ensures the authenticated user has one of the allowed roles.
export const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: `${roles.join(' or ')} access required` })
  }
  next()
}
