import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import multer from 'multer'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const uploadDir = path.resolve(__dirname, '../../uploads')

// Ensure the uploads directory exists before multer writes files.
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    // Strip unsafe characters to avoid path issues.
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')
    cb(null, `${Date.now()}-${safeName}`)
  },
})

// Accept common document/image types for task attachments (max 5 files, 5MB each).
export const uploadTaskFiles = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter: (_req, file, cb) => {
    const allowed = /\.(pdf|png|jpe?g|gif|webp|doc|docx|txt|zip)$/i
    if (allowed.test(file.originalname) || file.mimetype.startsWith('image/')) {
      cb(null, true)
    } else {
      cb(new Error('File type not allowed'))
    }
  },
}).array('attachments', 5)
