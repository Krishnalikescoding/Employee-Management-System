// Logs only the error code and message. Never log the whole error object: MySQL errors
// carry the full SQL text (including password hashes).
export const logError = (label, error) => {
  console.error(label, error?.code || '', error?.message || 'Unknown error')
}
