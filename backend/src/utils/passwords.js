import bcrypt from 'bcryptjs'

// Higher is slower to crack, but also slower to log in.
export const BCRYPT_ROUNDS = 12
export const BCRYPT_HASH_LENGTH = 60
const BCRYPT_MAX_BYTES = 72

// A complete bcrypt hash: version, cost, then 53 characters of salt and hash.
const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/

export const isBcryptHash = (value) =>
  typeof value === 'string' && BCRYPT_HASH_PATTERN.test(value)

// Bcrypt ignores everything after 72 bytes, so longer new passwords are rejected.
export const isPasswordTooLong = (plainPassword) =>
  Buffer.byteLength(plainPassword, 'utf8') > BCRYPT_MAX_BYTES

export const hashPassword = (plainPassword) => bcrypt.hash(plainPassword, BCRYPT_ROUNDS)

// The plain-text comparison only supports accounts that have not been migrated yet.
export const verifyPassword = (plainPassword, storedPassword) =>
  isBcryptHash(storedPassword)
    ? bcrypt.compare(plainPassword, storedPassword)
    : plainPassword === storedPassword
