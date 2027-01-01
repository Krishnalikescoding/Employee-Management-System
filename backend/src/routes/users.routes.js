import { Router } from 'express'
import {
  createEmployee,
  deleteEmployee,
  getEmployeeById,
  getEmployeeWorkload,
  getEmployees,
  updateEmployee,
  updateEmployeeStatus,
} from '../controllers/users.controller.js'
import { authenticate, requireRole } from '../middleware/auth.middleware.js'

const router = Router()

// Every employee route needs a signed-in admin.
const adminOnly = [authenticate, requireRole('admin')]

router.get('/employees', ...adminOnly, getEmployees)
router.get('/employees/:id/workload', ...adminOnly, getEmployeeWorkload)
router.get('/employees/:id', ...adminOnly, getEmployeeById)
router.post('/employees', ...adminOnly, createEmployee)
router.put('/employees/:id', ...adminOnly, updateEmployee)
router.patch('/employees/:id/status', ...adminOnly, updateEmployeeStatus)
router.delete('/employees/:id', ...adminOnly, deleteEmployee)

export default router
