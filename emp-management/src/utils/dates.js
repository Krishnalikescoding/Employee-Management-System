// Formats a date as YYYY-MM-DD in the user's own timezone, as <input type="date"> expects.
export const toDateInputValue = (date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// Date for reading, e.g. 5 Jan 2027.
export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
