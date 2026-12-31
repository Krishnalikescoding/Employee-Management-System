import fs from 'fs/promises'
import path from 'path'
import { uploadsDir } from '../middleware/upload.middleware.js'
import { logError } from './logError.js'

// Removes uploaded files whose database records are already gone. A missing file is fine.
export const removeUploadedFiles = async (filePaths) => {
  for (const filePath of filePaths) {
    try {
      await fs.unlink(path.join(uploadsDir, path.basename(filePath)))
    } catch (error) {
      if (error.code !== 'ENOENT') logError('Remove uploaded file error:', error)
    }
  }
}
