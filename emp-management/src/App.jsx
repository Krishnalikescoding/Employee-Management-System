import React, { useContext } from 'react'
import Login from './components/Login.jsx'
import EmployeeDashboard from './components/employee/EmployeeDashboard.jsx'
import AdminDashboard from './components/admin/AdminDashboard.jsx'
import { AuthContext } from './context/AuthProvider.jsx'
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom'

// Sends signed-in staff to their own dashboard.
const dashboardPath = (user) => (user.role === 'admin' ? '/admin' : '/employee')

const App = () => {
  const { user, authChecked, login, loading } = useContext(AuthContext)
  const navigate = useNavigate()

  // Authenticates via API, then routes user to the role-specific dashboard.
  const handleLogin = async (email, password, staySignedIn) => {
    try {
      const loggedInUser = await login(email, password, staySignedIn)
      navigate(dashboardPath(loggedInUser))
    } catch (error) {
      alert(error.message || 'Invalid credentials')
    }
  }

  // Avoid flashing protected routes before stored session is validated.
  if (!authChecked) {
    return <div className="dashboard-page" style={{ minHeight: '100vh' }} />
  }

  return (
    <Routes>
      <Route
        path='/login'
        element={
          user ? (
            <Navigate to={dashboardPath(user)} replace />
          ) : (
            <Login handleLogin={handleLogin} loading={loading} />
          )
        }
      />
      {/* Each dashboard opens only for its own role; everyone else goes to the login page. */}
      <Route
        path='/admin'
        element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" replace />}
      />
      <Route
        path='/employee'
        element={user?.role === 'employee' ? <EmployeeDashboard /> : <Navigate to="/login" replace />}
      />
      <Route path='*' element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
