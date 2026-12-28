import pool from '../config/db.js'
import { hashPassword } from '../utils/passwords.js'
import {
  EMPLOYEE_SELECT,
  isValidEmployeeId,
  toEmployeeResponse,
  validateCreateEmployee,
  validateUpdateEmployee,
} from '../utils/employeeHelpers.js'

const findEmployee = async (id) => {
  const [rows] = await pool.query(
    `SELECT ${EMPLOYEE_SELECT} FROM users WHERE id = ? AND role = 'employee' LIMIT 1`,
    [id]
  )
  return rows[0] || null
}

// Returns active task count for a selected employee (used before assignment).
export const getEmployeeWorkload = async (req, res) => {
  const { id } = req.params

  try {
    const [[{ activeCount }]] = await pool.query(
      `SELECT COUNT(*) AS activeCount FROM tasks
       WHERE employee_id = ? AND status NOT IN ('completed', 'failed')`,
      [id]
    )

    return res.json({ employeeId: Number(id), activeCount })
  } catch (error) {
    console.error('Get workload error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}

// Lists employees for the admin dashboard and task assignment dropdown.
export const getEmployees = async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT ${EMPLOYEE_SELECT} FROM users
       WHERE role = 'employee'
       ORDER BY is_active DESC, id ASC`
    )

    return res.json({ employees: rows.map(toEmployeeResponse) })
  } catch (error) {
    console.error('Get employees error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}

export const getEmployeeById = async (req, res) => {
  if (!isValidEmployeeId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid employee ID' })
  }

  try {
    const employee = await findEmployee(req.params.id)
    if (!employee) return res.status(404).json({ message: 'Employee not found' })

    return res.json({ employee: toEmployeeResponse(employee) })
  } catch (error) {
    console.error('Get employee error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}

export const createEmployee = async (req, res) => {
  const errors = validateCreateEmployee(req.body)
  if (errors.length) {
    return res.status(400).json({ message: errors[0], errors })
  }

  const email = req.body.email.trim().toLowerCase()

  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email])
    if (existing.length) {
      return res.status(409).json({ message: 'An account with this email already exists' })
    }

    const hashedPassword = await hashPassword(req.body.password)
    const [result] = await pool.query(
      `INSERT INTO users (
        email, password, first_name, last_name, phone_number, designation,
        joining_date, role, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'employee', 1)`,
      [
        email,
        hashedPassword,
        req.body.firstName.trim(),
        req.body.lastName.trim(),
        req.body.phoneNumber.trim(),
        req.body.designation.trim(),
        req.body.joiningDate,
      ]
    )

    const employee = await findEmployee(result.insertId)
    return res.status(201).json({ employee: toEmployeeResponse(employee) })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'An account with this email already exists' })
    }
    console.error('Create employee error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}

export const updateEmployee = async (req, res) => {
  if (!isValidEmployeeId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid employee ID' })
  }

  const errors = validateUpdateEmployee(req.body)
  if (errors.length) {
    return res.status(400).json({ message: errors[0], errors })
  }

  try {
    const employee = await findEmployee(req.params.id)
    if (!employee) return res.status(404).json({ message: 'Employee not found' })

    await pool.query(
      `UPDATE users
       SET first_name = ?, last_name = ?, phone_number = ?, designation = ?
       WHERE id = ? AND role = 'employee'`,
      [
        req.body.firstName.trim(),
        req.body.lastName.trim(),
        req.body.phoneNumber.trim(),
        req.body.designation.trim(),
        req.params.id,
      ]
    )

    const updated = await findEmployee(req.params.id)
    return res.json({ employee: toEmployeeResponse(updated) })
  } catch (error) {
    console.error('Update employee error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}

export const updateEmployeeStatus = async (req, res) => {
  if (!isValidEmployeeId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid employee ID' })
  }

  if (typeof req.body.isActive !== 'boolean') {
    return res.status(400).json({ message: 'isActive must be a boolean' })
  }

  try {
    const employee = await findEmployee(req.params.id)
    if (!employee) return res.status(404).json({ message: 'Employee not found' })

    await pool.query(
      `UPDATE users SET is_active = ? WHERE id = ? AND role = 'employee'`,
      [req.body.isActive ? 1 : 0, req.params.id]
    )

    const updated = await findEmployee(req.params.id)
    return res.json({ employee: toEmployeeResponse(updated) })
  } catch (error) {
    console.error('Update employee status error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}
