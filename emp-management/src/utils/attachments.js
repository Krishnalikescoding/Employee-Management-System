const IMAGE_EXT = /\.(png|jpe?g|gif|webp|bmp)$/i

export const isImageAttachment = (file) => {
  if (file.fileType === 'link') return false
  if (file.fileType?.startsWith('image/')) return true
  return IMAGE_EXT.test(file.fileName || '')
}
