export const API_URL =
  import.meta.env.VITE_API_URL || 'https://manthan-infotech-workforce.onrender.com'

const getAuthToken = () =>
  localStorage.getItem('authToken') || sessionStorage.getItem('authToken')

export const apiRequest = async (path, options = {}) => {
  const token = getAuthToken()
  const headers = { ...(options.headers || {}) }

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let response

  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers })
  } catch {
    throw new Error(
      `Cannot reach API at ${API_URL}. ` +
        'Make sure the backend is running and VITE_API_URL is correct. ' +
        'For local setup use http://localhost:5000 and check /api/health.'
    )
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(data.message || 'Request failed')
    error.data = data
    throw error
  }

  return data
}

export const getAttachmentBlobRequest = async (attachmentId) => {
  const token = getAuthToken()
  const headers = token ? { Authorization: `Bearer ${token}` } : {}

  let response

  try {
    response = await fetch(`${API_URL}/api/attachments/${attachmentId}`, { headers })
  } catch {
    throw new Error('Could not reach the attachment API')
  }

  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.message || 'Could not load attachment')
  }

  return response.blob()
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
export const createEmployeeRequest = (employee) =>
  apiRequest('/api/users/employees', {
    method: 'POST',
    body: JSON.stringify(employee),
  })
export const updateEmployeeRequest = (id, employee) =>
  apiRequest(`/api/users/employees/${id}`, {
    method: 'PUT',
    body: JSON.stringify(employee),
  })
export const updateEmployeeStatusRequest = (id, isActive) =>
  apiRequest(`/api/users/employees/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ isActive }),
  })
// Fails with error.data.taskCount if the employee has tasks and deleteTasks is false.
export const deleteEmployeeRequest = (id, deleteTasks = false) =>
  apiRequest(`/api/users/employees/${id}${deleteTasks ? '?deleteTasks=true' : ''}`, {
    method: 'DELETE',
  })
export const getEmployeeWorkloadRequest = (id) =>
  apiRequest(`/api/users/employees/${id}/workload`)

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

export const deleteTaskRequest = (taskId) =>
  apiRequest(`/api/tasks/${taskId}`, { method: 'DELETE' })

export const createServiceRequest = (request) =>
  apiRequest('/api/requests', {
    method: 'POST',
    body: JSON.stringify(request),
  })
export const getServiceRequests = () => apiRequest('/api/requests')
export const updateServiceRequestStatus = (id, action, reason) =>
  apiRequest(`/api/requests/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ action, reason }),
  })

export const getNotificationsRequest = () => apiRequest('/api/notifications')
export const markNotificationsReadRequest = () =>
  apiRequest('/api/notifications/read', { method: 'PATCH' })
