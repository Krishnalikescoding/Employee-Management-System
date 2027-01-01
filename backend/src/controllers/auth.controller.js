import jwt from 'jsonwebtoken'
import pool from '../config/db.js'
import { logError } from '../utils/logError.js'
import { hashPassword, isBcryptHash, verifyPassword } from '../utils/passwords.js'

// The user details that are safe to send to the browser (never the password).
const toPublicUser = (row) => ({
  id: row.id,
  email: row.email,
  firstName: row.first_name,
  role: row.role,
})

// Temporary: replaces a legacy plain-text password with a hash after a correct login.
// Remove this and the plain-text branch in verifyPassword once db:hash-passwords has been run.
const upgradeLegacyPassword = async (user, plainPassword) => {
  try {
    // Matching the old value avoids overwriting a password that was changed in the meantime.
    await pool.query('UPDATE users SET password = ? WHERE id = ? AND password = ?', [
      await hashPassword(plainPassword),
      user.id,
      user.password,
    ])
  } catch (error) {
    // The password was correct, so a failed upgrade should not block the login.
    logError('Password upgrade error:', error)
  }
}

// POST /api/auth/login. Checks the password and returns a token the app sends with later requests.
export const login = async (req, res) => {
  const { email, password } = req.body || {}

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' })
  }

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password must be text' })
  }

  try {
    const [rows] = await pool.query(
      'SELECT id, email, password, first_name, role, is_active FROM users WHERE email = ? LIMIT 1',
      [email.trim()]
    )

    if (rows.length === 0) {
      // Same message as a wrong password, so nobody can find out which emails exist.
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const user = rows[0]

    if (!user.is_active) {
      return res.status(403).json({ message: 'Account is disabled' })
    }

    const valid = await verifyPassword(password, user.password)

    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    if (!isBcryptHash(user.password)) {
      await upgradeLegacyPassword(user, password)
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    )

    return res.json({
      token,
      user: toPublicUser(user),
    })
  } catch (error) {
    logError('Login error:', error)
    return res.status(500).json({ message: 'Server error during login' })
  }
}

// GET /api/auth/me. Used when the app opens, to check that the saved session is still valid.
export const getMe = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, email, first_name, role FROM users WHERE id = ? AND is_active = 1 LIMIT 1',
      [req.user.id]
    )

    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found' })
    }

    return res.json({ user: toPublicUser(rows[0]) })
  } catch (error) {
    logError('Get me error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}
