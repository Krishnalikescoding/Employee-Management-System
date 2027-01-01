import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import mysql from 'mysql2/promise'
import { dbConfig } from '../src/config/db.js'
import { hashPassword } from '../src/utils/passwords.js'
import { getSeedUsers } from './seedUsers.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const schemaPath = path.resolve(__dirname, '../database/schema.sql')
// Connect without choosing a database, because it may not exist yet.
const { database: dbName, ...serverConfig } = dbConfig
// WARNING: --reset (npm run db:reset) deletes the whole database and all its data.
const shouldReset = process.argv.includes('--reset')

const databaseExists = async (connection) => {
  const [rows] = await connection.query(
    'SELECT 1 FROM information_schema.SCHEMATA WHERE SCHEMA_NAME = ?',
    [dbName]
  )
  return rows.length > 0
}

// Having any users means this database is already in use.
const countUsers = async (connection) => {
  const [tables] = await connection.query("SHOW TABLES LIKE 'users'")
  if (!tables.length) return 0
  const [[{ count }]] = await connection.query('SELECT COUNT(*) AS count FROM users')
  return count
}

// Creates the database, missing tables and starting accounts. Existing data is kept without --reset.
const run = async () => {
  console.log('Connecting to MySQL...')
  const connection = await mysql.createConnection({ ...serverConfig, multipleStatements: true })

  try {
    let exists = await databaseExists(connection)
    let userCount = 0

    if (exists && !shouldReset) {
      await connection.query(`USE \`${dbName}\``)
      userCount = await countUsers(connection)
    }

    // Read the seed accounts first, so missing settings stop the script before any change.
    const seedUsers = userCount === 0 ? getSeedUsers() : []

    if (exists && shouldReset) {
      console.log(`Resetting database "${dbName}"...`)
      await connection.query(`DROP DATABASE \`${dbName}\``)
      exists = false
    }

    if (!exists) {
      await connection.query(
        `CREATE DATABASE \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      )
    }

    await connection.query(`USE \`${dbName}\``)
    await connection.query(fs.readFileSync(schemaPath, 'utf8'))

    if (userCount > 0) {
      console.log(`Database "${dbName}" is already set up (${userCount} users).`)
      console.log('Existing data was kept; only missing tables were created.')
      console.log('To wipe and recreate from scratch: npm run db:reset')
      return
    }

    for (const user of seedUsers) {
      const hash = await hashPassword(user.password)
      await connection.query(
        'INSERT IGNORE INTO users (email, password, first_name, role) VALUES (?, ?, ?, ?)',
        [user.email, hash, user.firstName, user.role]
      )
    }

    console.log('Done! Database is ready with bcrypt-hashed passwords.')
    console.log('Login with any email/password pair configured in backend/.env.')
  } finally {
    await connection.end()
  }
}

run().catch((error) => {
  console.error('\nDatabase setup failed:\n')
  if (error.code === 'ECONNREFUSED') {
    console.error('MySQL is not running. Start MySQL (or your MySQL service), then run again.')
  } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
    console.error('Wrong database username/password. Update DB_USER and DB_PASSWORD in backend/.env')
  } else {
    console.error(error.message)
  }
  process.exit(1)
})
