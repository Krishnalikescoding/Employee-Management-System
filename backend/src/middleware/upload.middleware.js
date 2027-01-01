import fs from 'fs'
import path from 'path'
import { randomUUID } from 'crypto'
import { fileURLToPath } from 'url'
import multer from 'multer'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const uploadsDir = path.resolve(__dirname, '../../uploads')

// The uploads folder is not in Git, so create it on a fresh install.
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

// Accepted file types. The extension and the type reported by the browser must match.
const ALLOWED_MIME_BY_EXT = {
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.txt': 'text/plain',
  '.zip': 'application/zip',
}

// Saves up to 5 files of 5 MB each from the "attachments" form field.
export const uploadTaskFiles = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    // A random name prevents clashes and keeps user-chosen names off the disk.
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase()
      cb(null, `${Date.now()}-${randomUUID()}${ext}`)
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()

    // SVG files can contain scripts, so they are refused.
    if (ext === '.svg' || file.mimetype.includes('svg')) {
      return cb(new Error('SVG files are not allowed'))
    }

    if (ALLOWED_MIME_BY_EXT[ext] !== file.mimetype) {
      return cb(new Error('File type not allowed'))
    }

    return cb(null, true)
  },
}).array('attachments', 5)
