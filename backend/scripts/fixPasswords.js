import mysql from 'mysql2/promise'
import { dbConfig } from '../src/config/db.js'
import { hashPassword } from '../src/utils/passwords.js'
import { preparePasswordColumn } from './passwordColumn.js'
import { getSeedUsers } from './seedUsers.js'

// Deliberately RESETS the three accounts configured in backend/.env to the passwords set there.
// To convert existing passwords without changing them, use hashPasswords.js instead.
const run = async () => {
  const users = getSeedUsers()
  const connection = await mysql.createConnection(dbConfig)

  try {
    await preparePasswordColumn(connection)

    for (const user of users) {
      const hash = await hashPassword(user.password)
      const [result] = await connection.query('UPDATE users SET password = ? WHERE email = ?', [
        hash,
        user.email,
      ])
      console.log(
        result.affectedRows
          ? `Password reset for ${user.email}`
          : `No account found for ${user.email}; nothing changed`
      )
    }

    console.log('Done. Passwords are stored as bcrypt hashes; no values were printed.')
  } finally {
    await connection.end()
  }
}

run().catch((error) => {
  console.error('Password reset failed:', error.message)
  process.exit(1)
})
