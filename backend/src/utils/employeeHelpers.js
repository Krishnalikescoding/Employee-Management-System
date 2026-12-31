import { isPasswordTooLong } from './passwords.js'

export const formatEmployeeId = (id) => `EMP-${String(id).padStart(4, '0')}`

export const EMPLOYEE_SELECT = `
  id, email, first_name, last_name, phone_number, designation,
  DATE_FORMAT(joining_date, '%Y-%m-%d') AS joining_date,
  is_active, created_at
`

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const PHONE_PATTERN = /^[+\d][\d\s()-]{6,20}$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export const isText = (value, maxLength) =>
  typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLength

export const isValidDate = (value) => {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

export const toEmployeeResponse = (row) => ({
  id: row.id,
  employeeId: formatEmployeeId(row.id),
  email: row.email,
  firstName: row.first_name,
  lastName: row.last_name || '',
  fullName: [row.first_name, row.last_name].filter(Boolean).join(' '),
  phoneNumber: row.phone_number || '',
  designation: row.designation || '',
  joiningDate: row.joining_date || null,
  isActive: Boolean(row.is_active),
  createdAt: row.created_at,
})

export const validateCreateEmployee = (body = {}) => {
  const errors = []

  if (!isText(body.firstName, 100)) errors.push('First name is required (max 100 characters)')
  if (!isText(body.lastName, 100)) errors.push('Last name is required (max 100 characters)')
  if (!isText(body.email, 255) || !EMAIL_PATTERN.test(body.email.trim())) {
    errors.push('A valid email is required')
  }
  if (!isText(body.phoneNumber, 30) || !PHONE_PATTERN.test(body.phoneNumber.trim())) {
    errors.push('A valid phone number is required')
  }
  if (!isText(body.designation, 100)) {
    errors.push('Designation is required (max 100 characters)')
  }
  if (!isValidDate(body.joiningDate)) errors.push('A valid joining date is required')
  if (typeof body.password !== 'string' || body.password.length < 8 || isPasswordTooLong(body.password)) {
    errors.push('Temporary password must be at least 8 characters and at most 72 bytes')
  }

  return errors
}

export const validateUpdateEmployee = (body = {}) => {
  const errors = []

  if (!isText(body.firstName, 100)) errors.push('First name is required (max 100 characters)')
  if (!isText(body.lastName, 100)) errors.push('Last name is required (max 100 characters)')
  if (!isText(body.phoneNumber, 30) || !PHONE_PATTERN.test(body.phoneNumber.trim())) {
    errors.push('A valid phone number is required')
  }
  if (!isText(body.designation, 100)) {
    errors.push('Designation is required (max 100 characters)')
  }

  return errors
}

export const isValidEmployeeId = (id) => {
  const numericId = Number(id)
  return Number.isInteger(numericId) && numericId > 0
}
