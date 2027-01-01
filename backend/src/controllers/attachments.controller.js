import path from 'path'
import pool from '../config/db.js'
import { logError } from '../utils/logError.js'
import { uploadsDir } from '../middleware/upload.middleware.js'

// GET /api/attachments/:id. Sends an uploaded file to an admin or to the employee who has the task.
export const downloadAttachment = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.file_path, t.employee_id
       FROM task_attachments a
       JOIN tasks t ON t.id = a.task_id
       WHERE a.id = ? LIMIT 1`,
      [req.params.id]
    )

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Attachment not found' })
    }

    const attachment = rows[0]

    if (req.user.role !== 'admin' && Number(attachment.employee_id) !== Number(req.user.id)) {
      return res.status(403).json({ message: 'Access denied' })
    }

    if (!attachment.file_path) {
      return res.status(404).json({ message: 'Attachment not found' })
    }

    // Keep only the file name, so a stored path can never point outside the uploads folder.
    const safeName = path.basename(attachment.file_path)
    const filePath = path.resolve(uploadsDir, safeName)

    if (path.dirname(filePath) !== uploadsDir) {
      return res.status(400).json({ message: 'Invalid attachment path' })
    }

    // Stops the browser guessing a different, possibly unsafe, file type.
    res.set('X-Content-Type-Options', 'nosniff')
    res.set('Content-Disposition', 'inline')

    return res.sendFile(filePath, (error) => {
      if (error && !res.headersSent) {
        res.status(404).json({ message: 'File not found' })
      }
    })
  } catch (error) {
    logError('Download attachment error:', error)
    return res.status(500).json({ message: 'Server error' })
  }
}
