import mysql from 'mysql2/promise'
import { dbConfig } from '../src/config/db.js'
import { hashPassword, isBcryptHash } from '../src/utils/passwords.js'
import { preparePasswordColumn } from './passwordColumn.js'

// Converts every remaining plain-text password to a bcrypt hash. Safe to run more than once.
const run = async () => {
  console.log('Back up the database before the first run (see "Password management" in README.md).')

  const connection = await mysql.createConnection(dbConfig)

  try {
    await preparePasswordColumn(connection)

    // All rows are converted together: if anything fails, every password stays as it was.
    await connection.beginTransaction()
    const [users] = await connection.query('SELECT id, password FROM users FOR UPDATE')
    let converted = 0
    let alreadyHashed = 0
    const needsReview = []

    for (const user of users) {
      if (isBcryptHash(user.password)) {
        alreadyHashed += 1
      } else if (!user.password || /^\$2[abxy]\$/.test(user.password)) {
        // Empty, or an incomplete/unsupported hash: hashing it would not give a usable login.
        needsReview.push(user.id)
      } else {
        const hash = await hashPassword(user.password)
        await connection.query('UPDATE users SET password = ? WHERE id = ?', [hash, user.id])
        converted += 1
      }
    }

    await connection.commit()

    console.log(
      `Password conversion complete: ${converted} user(s) hashed, ${alreadyHashed} already hashed.`
    )
    if (needsReview.length) {
      console.log(
        `Skipped user ID(s) ${needsReview.join(', ')}: password is empty or looks like a damaged hash.`
      )
    }
    console.log('Tasks, attachments, and notifications were not modified.')
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    await connection.end()
  }
}

run().catch((error) => {
  console.error('Password conversion failed:', error.message)
  process.exit(1)
})
