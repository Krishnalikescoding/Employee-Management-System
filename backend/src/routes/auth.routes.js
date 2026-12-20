import { Router } from 'express'
import { getMe, login } from '../controllers/auth.controller.js'
import { authenticate } from '../middleware/auth.middleware.js'

const router = Router()

// Public login endpoint; /me is used by the frontend to restore sessions.
router.post('/login', login)
router.get('/me', authenticate, getMe)

export default router
