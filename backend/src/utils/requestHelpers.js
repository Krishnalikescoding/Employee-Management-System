import { EMAIL_PATTERN, PHONE_PATTERN, isText, isValidDate } from './employeeHelpers.js'

// Reference number given to the customer, e.g. REQ-0012.
export const formatRequestReference = (id) => `REQ-${String(id).padStart(4, '0')}`

// The status is worked out from the linked task, so it can never disagree with it.
const REQUEST_STATUS = `
  CASE
    WHEN r.completed_at IS NOT NULL OR t.status = 'completed' THEN 'completed'
    WHEN r.rejected_at IS NOT NULL THEN 'rejected'
    WHEN t.id IS NULL OR t.status = 'failed' THEN 'new'
    ELSE 'assigned'
  END
`

// Reads requests with their status, linked task and employee. Add a WHERE or ORDER BY after it.
export const REQUEST_SELECT = `
  SELECT r.id, r.customer_name, r.phone_number, r.email, r.service, r.description, r.address,
    DATE_FORMAT(r.preferred_date, '%Y-%m-%d') AS preferred_date,
    r.task_id, r.reject_reason, r.created_at, ${REQUEST_STATUS} AS status,
    t.task_code, t.status AS task_status, u.first_name AS employee_name
  FROM service_requests r
  LEFT JOIN tasks t ON t.id = r.task_id
  LEFT JOIN users u ON u.id = t.employee_id
`

// Converts a database row into the shape the staff app expects.
export const toRequestResponse = (row) => ({
  id: row.id,
  reference: formatRequestReference(row.id),
  customerName: row.customer_name,
  phoneNumber: row.phone_number,
  email: row.email || '',
  service: row.service,
  description: row.description,
  address: row.address,
  preferredDate: row.preferred_date,
  status: row.status,
  rejectReason: row.reject_reason || '',
  taskCode: row.task_code,
  taskStatus: row.task_status,
  employeeName: row.employee_name,
  createdAt: row.created_at,
})

// Checks the public form. Returns a list of messages; an empty list means the input is fine.
export const validateServiceRequest = (body = {}) => {
  const errors = []

  if (!isText(body.customerName, 100)) errors.push('Your name is required (max 100 characters)')
  if (!isText(body.phoneNumber, 30) || !PHONE_PATTERN.test(body.phoneNumber.trim())) {
    errors.push('A valid phone number is required')
  }
  if (body.email && (!isText(body.email, 255) || !EMAIL_PATTERN.test(body.email.trim()))) {
    errors.push('Enter a valid email or leave it empty')
  }
  if (!isText(body.service, 100)) errors.push('Please choose a service')
  if (!isText(body.description, 1000)) {
    errors.push('Please describe the problem (max 1000 characters)')
  }
  if (!isText(body.address, 300)) errors.push('Your address is required (max 300 characters)')
  if (body.preferredDate) {
    // One day of slack, because the customer's timezone can be behind the server's.
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    if (!isValidDate(body.preferredDate) || body.preferredDate < yesterday) {
      errors.push('Preferred date cannot be in the past')
    }
  }

  return errors
}
