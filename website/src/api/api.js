// Address of the backend. Set VITE_API_URL in .env; the live address is used if it is missing.
const API_URL = import.meta.env.VITE_API_URL || 'https://manthan-infotech-workforce.onrender.com'

// Sends a service request to the same backend the staff app uses.
export const createServiceRequest = async (request) => {
  let response

  try {
    response = await fetch(`${API_URL}/api/requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    })
  } catch {
    throw new Error('We could not reach our server. Please check your connection or call us.')
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || 'Your request could not be sent. Please call us.')
  return data
}
