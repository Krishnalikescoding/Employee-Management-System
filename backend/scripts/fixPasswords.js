import mysql from 'mysql2/promise'
import dotenv from 'dotenv'
import { hashPassword } from '../src/utils/passwords.js'
import { getSeedUsers } from './userCredentials.js'

dotenv.config()

const run = async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'employee_management',
  })

  try {
    try {
      await connection.query(
        'ALTER TABLE users CHANGE COLUMN password_hash password VARCHAR(255) NOT NULL'
      )
    } catch {}

    const users = getSeedUsers()

    for (const user of users) {
      const hash = await hashPassword(user.password)
      await connection.query('UPDATE users SET password = ? WHERE email = ?', [
        hash,
        user.email,
      ])
      console.log(`Password updated for ${user.email}`)
    }

    console.log('Done. Passwords are stored as bcrypt hashes; no values were printed.')
  } finally {
    await connection.end()
  }
}

run().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
