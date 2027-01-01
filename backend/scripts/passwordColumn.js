import { BCRYPT_HASH_LENGTH } from '../src/utils/passwords.js'

// Returns each column of the users table with its maximum text length.
const getColumns = async (connection) => {
  const [rows] = await connection.query(
    `SELECT COLUMN_NAME AS name, CHARACTER_MAXIMUM_LENGTH AS maxLength
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users'`
  )
  return new Map(rows.map((row) => [row.name, Number(row.maxLength)]))
}

// Makes sure users.password exists and can hold a full bcrypt hash before anything is written.
export const preparePasswordColumn = async (connection) => {
  let columns = await getColumns(connection)

  // Older versions of this project called the column password_hash.
  if (!columns.has('password') && columns.has('password_hash')) {
    await connection.query(
      'ALTER TABLE users CHANGE COLUMN password_hash password VARCHAR(255) NOT NULL'
    )
    console.log('Renamed column users.password_hash to users.password.')
    columns = await getColumns(connection)
  }

  if (!columns.has('password')) {
    throw new Error('Column users.password was not found. Check DB_NAME, or run npm run db:setup.')
  }

  if (columns.get('password') < BCRYPT_HASH_LENGTH) {
    throw new Error(
      'Column users.password is too short for bcrypt hashes. Nothing was changed. Run this SQL first: ' +
        'ALTER TABLE users MODIFY COLUMN password VARCHAR(255) NOT NULL;'
    )
  }
}
