const IMAGE_EXT = /\.(png|jpe?g|gif|webp|bmp)$/i

// Decides whether an attachment is shown as a picture or as a link.
export const isImageAttachment = (file) => {
  if (file.fileType === 'link') return false
  if (file.fileType?.startsWith('image/')) return true
  return IMAGE_EXT.test(file.fileName || '')
}
