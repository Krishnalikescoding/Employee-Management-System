import { Router } from 'express'
import {
  createTask,
  deleteTask,
  getAllTasks,
  getMyTasks,
  updateTaskStatus,
} from '../controllers/tasks.controller.js'
import { authenticate, requireRole } from '../middleware/auth.middleware.js'
import { uploadTaskFiles } from '../middleware/upload.middleware.js'

const router = Router()

// Wrap multer so upload errors return a clean JSON response.
const handleUpload = (req, res, next) => {
  uploadTaskFiles(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message })
    next()
  })
}

// Admin creates and deletes tasks; employees read/update only their own tasks.
router.post('/', authenticate, requireRole('admin'), handleUpload, createTask)
router.get('/my', authenticate, requireRole('employee'), getMyTasks)
router.get('/all', authenticate, requireRole('admin'), getAllTasks)
router.patch('/:id/status', authenticate, requireRole('employee'), updateTaskStatus)
router.delete('/:id', authenticate, requireRole('admin'), deleteTask)

export default router
