import { Router } from 'express'
import { downloadAttachment } from '../controllers/attachments.controller.js'
import { authenticate } from '../middleware/auth.middleware.js'

const router = Router()

// Any signed-in user can ask; the controller checks whether the file is theirs to see.
router.get('/:id', authenticate, downloadAttachment)

export default router
