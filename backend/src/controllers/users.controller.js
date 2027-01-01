import pool from '../config/db.js'
import { logError } from '../utils/logError.js'
import { hashPassword } from '../utils/passwords.js'
import { removeUploadedFiles } from '../utils/uploadedFiles.js'
import {
  EMPLOYEE_SELECT,
  isValidEmployeeId,
  toEmployeeResponse,
  validateCreateEmployee,
  validateUpdateEmployee,
} from '../utils/employeeHelpers.js'

// Finds employees only, so these routes can never read or change an admin account.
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
    logError('Get workload error:', error)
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
    logError('Get employees error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}

// GET /api/users/employees/:id
export const getEmployeeById = async (req, res) => {
  if (!isValidEmployeeId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid employee ID' })
  }

  try {
    const employee = await findEmployee(req.params.id)
    if (!employee) return res.status(404).json({ message: 'Employee not found' })

    return res.json({ employee: toEmployeeResponse(employee) })
  } catch (error) {
    logError('Get employee error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}

// POST /api/users/employees. Creates the employee together with their login account.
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
    // The database caught a duplicate that was added after the check above.
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'An account with this email already exists' })
    }
    logError('Create employee error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}

// PUT /api/users/employees/:id. Changes name and contact details, not the email or password.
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
    logError('Update employee error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}

// PATCH /api/users/employees/:id/status. Turns an account on or off and keeps all its tasks.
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
    logError('Update employee status error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}

// Permanently deletes an employee. The database also deletes their tasks, attachments, and
// notifications, so employees with tasks are only deleted when ?deleteTasks=true is sent.
export const deleteEmployee = async (req, res) => {
  const { id } = req.params
  if (!isValidEmployeeId(id)) {
    return res.status(400).json({ message: 'Invalid employee ID' })
  }

  let connection
  try {
    connection = await pool.getConnection()
    await connection.beginTransaction()

    // Locking the row stops new tasks being assigned while we check and delete.
    const [employees] = await connection.query(
      "SELECT id FROM users WHERE id = ? AND role = 'employee' FOR UPDATE",
      [id]
    )
    if (employees.length === 0) {
      await connection.rollback()
      return res.status(404).json({ message: 'Employee not found' })
    }

    const [[{ taskCount }]] = await connection.query(
      'SELECT COUNT(*) AS taskCount FROM tasks WHERE employee_id = ?',
      [id]
    )
    if (taskCount > 0 && req.query.deleteTasks !== 'true') {
      await connection.rollback()
      return res.status(409).json({
        message: `This employee has ${taskCount} task(s), which would also be deleted`,
        taskCount,
      })
    }

    // Read the file paths first, because their records disappear with the tasks.
    const [files] = await connection.query(
      `SELECT a.file_path FROM task_attachments a
       JOIN tasks t ON t.id = a.task_id
       WHERE t.employee_id = ? AND a.file_path IS NOT NULL`,
      [id]
    )
    await connection.query("DELETE FROM users WHERE id = ? AND role = 'employee'", [id])
    await connection.commit()

    // Only remove files once the database has definitely deleted their records.
    await removeUploadedFiles(files.map((file) => file.file_path))
    return res.json({ message: 'Employee deleted', deletedTasks: taskCount })
  } catch (error) {
    if (connection) await connection.rollback().catch(() => {})
    logError('Delete employee error:', error)
    return res.status(500).json({ message: 'Server error' })
  } finally {
    // Always give the connection back, or the pool would run out.
    connection?.release()
  }
}
