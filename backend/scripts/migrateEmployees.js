import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

dotenv.config()

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const sqlPath = path.resolve(__dirname, '../database/03_employee_management.sql')
const dbName = process.env.DB_NAME || 'employee_management'

const run = async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: dbName,
  })

  try {
    const [columns] = await connection.query(
      'SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?',
      [dbName, 'users']
    )
    const existing = new Set(columns.map((col) => col.COLUMN_NAME))

    const statements = fs
      .readFileSync(sqlPath, 'utf8')
      .split(';')
      .map((statement) => statement.trim())
      .filter(Boolean)

    let applied = 0
    for (const statement of statements) {
      const match = statement.match(/ADD COLUMN\s+(\w+)/i)
      if (!match) throw new Error(`Unsupported statement: ${statement}`)
      if (existing.has(match[1])) continue
      await connection.query(statement)
      applied += 1
    }

    console.log(
      applied === 0
        ? 'Employee columns already present. Nothing to do.'
        : `Applied ${applied} employee column change(s) to ${dbName}.users.`
    )
  } finally {
    await connection.end()
  }
}

run().catch((error) => {
  console.error('Employee migration failed:', error.message)
  process.exit(1)
})
