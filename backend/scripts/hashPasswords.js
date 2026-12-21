import mysql from 'mysql2/promise'
import dotenv from 'dotenv'
import { hashPassword, isBcryptHash } from '../src/utils/passwords.js'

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

    const [users] = await connection.query('SELECT id, password FROM users')
    let converted = 0

    for (const user of users) {
      if (isBcryptHash(user.password)) continue
      const hash = await hashPassword(String(user.password ?? ''))
      await connection.query('UPDATE users SET password = ? WHERE id = ?', [hash, user.id])
      converted += 1
    }

    console.log(
      `Password conversion complete: ${converted} user(s) hashed, ${
        users.length - converted
      } already hashed.`
    )
    console.log('Tasks, attachments, and notifications were not modified.')
  } finally {
    await connection.end()
  }
}

run().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
