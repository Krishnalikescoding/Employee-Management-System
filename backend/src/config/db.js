import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

dotenv.config()

// Connection settings shared by the API and the scripts in backend/scripts.
export const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'employee_management',
}

// Shared MySQL connection pool used by all controllers.
const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: 10,
})

export default pool
