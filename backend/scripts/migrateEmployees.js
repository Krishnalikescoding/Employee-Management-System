import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import mysql from 'mysql2/promise'
import { dbConfig } from '../src/config/db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const sqlPath = path.resolve(__dirname, '../database/employee_columns.sql')
const dbName = dbConfig.database

const run = async () => {
  const connection = await mysql.createConnection(dbConfig)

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
