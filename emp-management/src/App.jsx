import React, { useContext } from 'react'
import Login from './components/Auth/Login.jsx'
import EmployeeDashboard from './components/Dashboard/EmployeeDashboard.jsx'
import AdminDashboard from './components/Dashboard/AdminDashboard.jsx'
import { AuthContext } from './context/AuthProvider.jsx'
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom'

const App = () => {
  const { user, authChecked, login, loading } = useContext(AuthContext)
  const navigate = useNavigate()

  // Authenticates via API, then routes user to the role-specific dashboard.
  const handleLogin = async (email, password, staySignedIn) => {
    try {
      const loggedInUser = await login(email, password, staySignedIn)

      if (loggedInUser.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/employee')
      }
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
      <Route path='/' element={<Login handleLogin={handleLogin} loading={loading} />} />
      <Route
        path='/admin'
        element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/" replace />}
      />
      <Route
        path='/employee'
        element={user?.role === 'employee' ? <EmployeeDashboard /> : <Navigate to="/" replace />}
      />
    </Routes>
  )
}

export default App
