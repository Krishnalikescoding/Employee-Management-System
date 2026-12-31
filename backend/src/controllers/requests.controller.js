import pool from '../config/db.js'
import { logError } from '../utils/logError.js'
import {
  REQUEST_SELECT,
  formatRequestReference,
  toRequestResponse,
  validateServiceRequest,
} from '../utils/requestHelpers.js'
import { markOverdueTasksFailed } from '../utils/taskHelpers.js'

// POST /api/requests (public)
export const createServiceRequest = async (req, res) => {
  const body = req.body || {}

  // Hidden form field that people never see. Only bots fill it in.
  if (body.companyFax) {
    return res.status(400).json({ message: 'Your request could not be sent. Please contact us directly.' })
  }

  const errors = validateServiceRequest(body)
  if (errors.length) {
    return res.status(400).json({ message: errors[0], errors })
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO service_requests (
        customer_name, phone_number, email, service, description, address, preferred_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        body.customerName.trim(),
        body.phoneNumber.trim(),
        body.email?.trim() || null,
        body.service.trim(),
        body.description.trim(),
        body.address.trim(),
        body.preferredDate || null,
      ]
    )

    return res.status(201).json({ reference: formatRequestReference(result.insertId) })
  } catch (error) {
    logError('Create service request error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}

// GET /api/requests (admin)
export const getServiceRequests = async (_req, res) => {
  try {
    await markOverdueTasksFailed()
    const [rows] = await pool.query(`${REQUEST_SELECT} ORDER BY r.id DESC`)
    return res.json({ requests: rows.map(toRequestResponse) })
  } catch (error) {
    logError('Get service requests error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}

// PATCH /api/requests/:id/status (admin): reject a new request, or reopen a rejected one.
// Assigned and completed come from the linked task and cannot be set here.
export const updateServiceRequestStatus = async (req, res) => {
  const id = Number(req.params.id)
  const { action, reason } = req.body || {}

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'Invalid request ID' })
  }
  if (!['reject', 'reopen'].includes(action)) {
    return res.status(400).json({ message: 'Action must be reject or reopen' })
  }
  if (action === 'reject' && (typeof reason !== 'string' || !reason.trim() || reason.trim().length > 500)) {
    return res.status(400).json({ message: 'A reason is required (max 500 characters)' })
  }

  try {
    const [rows] = await pool.query(`${REQUEST_SELECT} WHERE r.id = ?`, [id])
    if (rows.length === 0) return res.status(404).json({ message: 'Request not found' })

    const requiredStatus = action === 'reject' ? 'new' : 'rejected'
    if (rows[0].status !== requiredStatus) {
      return res.status(409).json({ message: `This request is ${rows[0].status}. Refresh the list.` })
    }

    // Matching task_id avoids rejecting a request that was forwarded a moment ago.
    const [result] = await pool.query(
      action === 'reject'
        ? 'UPDATE service_requests SET rejected_at = NOW(), reject_reason = ? WHERE id = ? AND task_id <=> ?'
        : 'UPDATE service_requests SET rejected_at = NULL, reject_reason = ? WHERE id = ? AND task_id <=> ?',
      [action === 'reject' ? reason.trim() : null, id, rows[0].task_id]
    )
    if (result.affectedRows === 0) {
      return res.status(409).json({ message: 'This request was just changed. Refresh the list.' })
    }

    const [updated] = await pool.query(`${REQUEST_SELECT} WHERE r.id = ?`, [id])
    return res.json({ request: toRequestResponse(updated[0]) })
  } catch (error) {
    logError('Update service request error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}
