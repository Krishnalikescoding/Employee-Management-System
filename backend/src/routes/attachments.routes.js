import { Router } from 'express'
import { downloadAttachment } from '../controllers/attachments.controller.js'
import { authenticate } from '../middleware/auth.middleware.js'

const router = Router()

router.get('/:id', authenticate, downloadAttachment)

export default router
