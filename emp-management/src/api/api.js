// Central API client used by the React app.
// Uses VITE_API_URL when provided; falls back to deployed API for convenience.
export const API_URL =
  import.meta.env.VITE_API_URL || 'https://manthan-infotech-workforce.onrender.com'

// Auth token is stored in localStorage ("stay signed in") or sessionStorage.
const getAuthToken = () =>
  localStorage.getItem('authToken') || sessionStorage.getItem('authToken')

// Generic request helper: adds JSON/auth headers and normalizes errors.
export const apiRequest = async (path, options = {}) => {
  const token = getAuthToken()

  const headers = {
    ...(options.headers || {}),
  }

  // Let the browser set multipart boundaries for FormData uploads.
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    })
  } catch {
    throw new Error(
      `Cannot reach API at ${API_URL}. ` +
        'Make sure the backend is running and VITE_API_URL is correct. ' +
        'For local setup use http://localhost:5000 and check /api/health.'
    )
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'Request failed')
  }

  return data
}

export const loginRequest = (email, password) =>
  apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })

export const getMeRequest = () => apiRequest('/api/auth/me')
export const getMyTasksRequest = () => apiRequest('/api/tasks/my')
export const getAllTasksRequest = () => apiRequest('/api/tasks/all')
export const getEmployeesRequest = () => apiRequest('/api/users/employees')
export const getEmployeeWorkloadRequest = (id) => apiRequest(`/api/users/employees/${id}/workload`)

export const createTaskRequest = (formData) =>
  apiRequest('/api/tasks', {
    method: 'POST',
    body: formData,
  })

export const updateTaskStatusRequest = (taskId, action) =>
  apiRequest(`/api/tasks/${taskId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ action }),
  })

export const getNotificationsRequest = () => apiRequest('/api/notifications')
export const markNotificationsReadRequest = () =>
  apiRequest('/api/notifications/read', { method: 'PATCH' })
