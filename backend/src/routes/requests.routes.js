import { Router } from 'express'
import {
  createServiceRequest,
  getServiceRequests,
  updateServiceRequestStatus,
} from '../controllers/requests.controller.js'
import { authenticate, requireRole } from '../middleware/auth.middleware.js'
import { serviceRequestLimiter } from '../middleware/rateLimit.middleware.js'

const router = Router()

// Anyone can send a request from the website; only admins can see and manage them.
router.post('/', serviceRequestLimiter, createServiceRequest)
router.get('/', authenticate, requireRole('admin'), getServiceRequests)
router.patch('/:id/status', authenticate, requireRole('admin'), updateServiceRequestStatus)

export default router
