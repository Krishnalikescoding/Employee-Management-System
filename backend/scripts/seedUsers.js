import { isPasswordTooLong } from '../src/utils/passwords.js'

const SEED_USERS = [
  {
    role: 'admin',
    emailKey: 'ADMIN_EMAIL',
    passwordKey: 'ADMIN_PASSWORD',
    nameKey: 'ADMIN_NAME',
    defaultEmail: 'admin@gmail.com',
    defaultName: 'Admin',
  },
  {
    role: 'employee',
    emailKey: 'EMPLOYEE1_EMAIL',
    passwordKey: 'EMPLOYEE1_PASSWORD',
    nameKey: 'EMPLOYEE1_NAME',
    defaultEmail: 'empganesh@gmail.com',
    defaultName: 'Employee One',
  },
  {
    role: 'employee',
    emailKey: 'EMPLOYEE2_EMAIL',
    passwordKey: 'EMPLOYEE2_PASSWORD',
    nameKey: 'EMPLOYEE2_NAME',
    defaultEmail: 'empsaurav@gmail.com',
    defaultName: 'Employee Two',
  },
]

export const getSeedUsers = () => {
  const users = SEED_USERS.map((config) => ({
    email: (process.env[config.emailKey] || config.defaultEmail).trim().toLowerCase(),
    password: process.env[config.passwordKey],
    firstName: process.env[config.nameKey] || config.defaultName,
    role: config.role,
  }))

  const missing = SEED_USERS.filter((config) => !process.env[config.passwordKey]).map(
    (config) => config.passwordKey
  )

  if (missing.length) {
    throw new Error(`Set ${missing.join(', ')} in backend/.env before running this command.`)
  }

  if (users.some((user) => isPasswordTooLong(user.password))) {
    throw new Error('Seed passwords must be at most 72 bytes.')
  }

  const emails = users.map((user) => user.email)
  if (new Set(emails).size !== emails.length) {
    throw new Error('Seed email addresses must be unique.')
  }

  return users
}
