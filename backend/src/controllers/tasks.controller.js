import pool from '../config/db.js'
import { logError } from '../utils/logError.js'
import {
  buildRemindAt,
  fetchTasksWithAttachments,
  formatTask,
  generateTaskCode,
  getCategoryFromTag,
  markOverdueTasksFailed,
  taskSelect,
  validateTaskInput,
} from '../utils/taskHelpers.js'
import { REQUEST_SELECT } from '../utils/requestHelpers.js'
import { removeUploadedFiles } from '../utils/uploadedFiles.js'

// Normalizes multipart/text body into the task fields expected by validation/helpers.
const parseBody = (req) => ({
  title: req.body.title,
  description: req.body.description,
  dueDate: req.body.dueDate,
  dueTime: req.body.dueTime || null,
  estimatedCompletion: req.body.estimatedCompletion || null,
  priority: req.body.priority,
  status: req.body.status || 'todo',
  tag: req.body.tag,
  customTag: req.body.customTag || null,
  employeeId: Number(req.body.employeeId),
  linkUrl: req.body.linkUrl || null,
  requestId: req.body.requestId ? Number(req.body.requestId) || 0 : null,
})

// GET /api/tasks/my (employee)
export const getMyTasks = async (req, res) => {
  try {
    // Keep statuses consistent by auto-failing overdue tasks before listing.
    await markOverdueTasksFailed()
    const tasks = await fetchTasksWithAttachments(
      `SELECT ${taskSelect} FROM tasks t
       JOIN users u ON u.id = t.employee_id
       WHERE t.employee_id = ?
       ORDER BY t.due_date ASC, t.due_time ASC`,
      [req.user.id]
    )
    return res.json({ tasks })
  } catch (error) {
    logError('Get my tasks error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}

// GET /api/tasks/all (admin)
export const getAllTasks = async (req, res) => {
  try {
    await markOverdueTasksFailed()
    const tasks = await fetchTasksWithAttachments(
      `SELECT ${taskSelect} FROM tasks t
       JOIN users u ON u.id = t.employee_id
       ORDER BY t.created_at DESC`,
      []
    )
    return res.json({ tasks })
  } catch (error) {
    logError('Get all tasks error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}

const REQUEST_UNAVAILABLE = 'This service request is no longer waiting to be assigned'

// POST /api/tasks (admin, multipart/form-data). With requestId, forwards a website service request.
export const createTask = async (req, res) => {
  const body = parseBody(req)
  const errors = validateTaskInput(body)

  if (errors.length) {
    return res.status(400).json({ message: errors[0], errors })
  }

  try {
    // Ensure the selected assignee exists and is an active employee.
    const [employees] = await pool.query(
      'SELECT id, first_name FROM users WHERE id = ? AND role = ? AND is_active = 1 LIMIT 1',
      [body.employeeId, 'employee']
    )

    if (employees.length === 0) {
      return res.status(400).json({ message: 'Invalid employee selected' })
    }

    let request = null
    if (body.requestId !== null) {
      const [requests] = await pool.query(`${REQUEST_SELECT} WHERE r.id = ?`, [body.requestId])
      request = requests[0]
      if (request?.status !== 'new') {
        return res.status(409).json({ message: REQUEST_UNAVAILABLE })
      }
    }

    const remindAt = buildRemindAt(body.dueDate, body.dueTime)
    // The real code needs the task's ID, which only exists after saving. It is set further down.
    const placeholderCode = `TASK-PENDING`
    const category = getCategoryFromTag(body.tag, body.customTag)

    const [result] = await pool.query(
      `INSERT INTO tasks (
        task_code, employee_id, assigned_by_id, title, description,
        due_date, due_time, estimated_completion, category, priority, status,
        tag, custom_tag, remind_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        placeholderCode,
        body.employeeId,
        req.user.id,
        body.title.trim(),
        body.description.trim(),
        body.dueDate,
        body.dueTime,
        body.estimatedCompletion?.trim() || null,
        category,
        body.priority,
        body.status,
        body.tag,
        body.tag === 'other' ? body.customTag?.trim() : null,
        remindAt,
      ]
    )

    if (request) {
      // Only link if nobody else forwarded or rejected the request since it was read above.
      const [linked] = await pool.query(
        `UPDATE service_requests SET task_id = ?, completed_at = IF(? = 'completed', NOW(), NULL)
         WHERE id = ? AND rejected_at IS NULL AND completed_at IS NULL AND task_id <=> ?`,
        [result.insertId, body.status, request.id, request.task_id]
      )
      if (linked.affectedRows === 0) {
        await pool.query('DELETE FROM tasks WHERE id = ?', [result.insertId])
        await removeUploadedFiles((req.files || []).map((file) => file.filename))
        return res.status(409).json({ message: REQUEST_UNAVAILABLE })
      }
    }

    // Generate a stable human-friendly code from the inserted row id.
    const taskCode = generateTaskCode(result.insertId)
    await pool.query('UPDATE tasks SET task_code = ? WHERE id = ?', [taskCode, result.insertId])

    // Persist uploaded files as attachment records.
    const files = req.files || []
    for (const file of files) {
      await pool.query(
        'INSERT INTO task_attachments (task_id, file_name, file_path, file_type) VALUES (?, ?, ?, ?)',
        [result.insertId, file.originalname, `/uploads/${file.filename}`, file.mimetype]
      )
    }

    // Optional external reference link.
    if (body.linkUrl?.trim()) {
      await pool.query(
        'INSERT INTO task_attachments (task_id, file_name, file_url, file_type) VALUES (?, ?, ?, ?)',
        [result.insertId, 'External link', body.linkUrl.trim(), 'link']
      )
    }

    const employee = employees[0]
    await pool.query(
      'INSERT INTO task_notifications (user_id, task_id, message) VALUES (?, ?, ?)',
      [
        body.employeeId,
        result.insertId,
        `New task ${taskCode} assigned: "${body.title.trim()}" (due ${body.dueDate})`,
      ]
    )

    const tasks = await fetchTasksWithAttachments(
      `SELECT ${taskSelect} FROM tasks t
       JOIN users u ON u.id = t.employee_id WHERE t.id = ?`,
      [result.insertId]
    )

    return res.status(201).json({ task: tasks[0] })
  } catch (error) {
    logError('Create task error:', error)
    return res.status(500).json({ message: error.message || 'Server error' })
  }
}

// Records completion on the service request itself, so it stays completed if the task is deleted later.
const markRequestCompleted = async (taskId) => {
  try {
    await pool.query('UPDATE service_requests SET completed_at = NOW() WHERE task_id = ?', [taskId])
  } catch (error) {
    // The task itself is already completed, so this should not fail the employee's action.
    logError('Mark request completed error:', error)
  }
}

// PATCH /api/tasks/:id/status (employee)
export const updateTaskStatus = async (req, res) => {
  const { id } = req.params
  const { action } = req.body

  if (!['completed', 'failed'].includes(action)) {
    return res.status(400).json({ message: 'Action must be completed or failed' })
  }

  try {
    await markOverdueTasksFailed()

    const [rows] = await pool.query(
      'SELECT id, employee_id, status, task_code FROM tasks WHERE id = ? LIMIT 1',
      [id]
    )

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Task not found' })
    }

    const task = rows[0]

    // Employees can only update tasks assigned to them.
    if (task.employee_id !== req.user.id) {
      return res.status(403).json({ message: 'Not allowed to update this task' })
    }

    if (['completed', 'failed'].includes(task.status)) {
      return res.status(400).json({ message: 'Task is already closed' })
    }

    const newStatus = action
    const completedAt = action === 'completed' ? new Date() : null
    const failedAt = action === 'failed' ? new Date() : null

    await pool.query(
      `UPDATE tasks SET status = ?, completed_at = ?, failed_at = ?, updated_at = NOW() WHERE id = ?`,
      [newStatus, completedAt, failedAt, id]
    )

    if (newStatus === 'completed') {
      await markRequestCompleted(id)
    }

    const tasks = await fetchTasksWithAttachments(
      `SELECT ${taskSelect} FROM tasks t
       JOIN users u ON u.id = t.employee_id WHERE t.id = ?`,
      [id]
    )

    return res.json({ task: tasks[0] })
  } catch (error) {
    logError('Update task status error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}

// DELETE /api/tasks/:id (admin). The database also deletes the task's attachments and notifications.
export const deleteTask = async (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'Invalid task ID' })
  }

  try {
    // Read the file paths first, because their records disappear with the task.
    const [files] = await pool.query(
      'SELECT file_path FROM task_attachments WHERE task_id = ? AND file_path IS NOT NULL',
      [id]
    )
    const [result] = await pool.query('DELETE FROM tasks WHERE id = ?', [id])

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Task not found' })
    }

    await removeUploadedFiles(files.map((file) => file.file_path))
    return res.json({ message: 'Task deleted' })
  } catch (error) {
    logError('Delete task error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}
