import bcrypt from 'bcryptjs'

export const BCRYPT_ROUNDS = 12

const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d{2}\$/

export const isBcryptHash = (value) =>
  typeof value === 'string' && BCRYPT_HASH_PATTERN.test(value)

export const hashPassword = (plainPassword) => bcrypt.hash(plainPassword, BCRYPT_ROUNDS)

export const verifyPassword = (plainPassword, storedPassword) =>
  isBcryptHash(storedPassword)
    ? bcrypt.compare(plainPassword, storedPassword)
    : plainPassword === storedPassword
