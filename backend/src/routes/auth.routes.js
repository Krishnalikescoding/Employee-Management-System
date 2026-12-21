import { Router } from 'express'
import { getMe, login } from '../controllers/auth.controller.js'
import { authenticate } from '../middleware/auth.middleware.js'
import { loginLimiter } from '../middleware/rateLimit.middleware.js'

const router = Router()

router.post('/login', loginLimiter, login)
router.get('/me', authenticate, getMe)

export default router
