import React, { useContext, useEffect } from 'react'
import Login from './components/Login.jsx'
import EmployeeDashboard from './components/employee/EmployeeDashboard.jsx'
import AdminDashboard from './components/admin/AdminDashboard.jsx'
import HomePage from './components/website/HomePage.jsx'
import RequestPage from './components/website/RequestPage.jsx'
import { APP_NAME, COMPANY_NAME } from './constants/branding.js'
import { AuthContext } from './context/AuthProvider.jsx'
import { Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom'

const STAFF_PATHS = ['/login', '/admin', '/employee']

// Sends signed-in staff to their own dashboard.
const dashboardPath = (user) => (user.role === 'admin' ? '/admin' : '/employee')

const App = () => {
  const { user, authChecked, login, loading } = useContext(AuthContext)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const isStaffPage = STAFF_PATHS.includes(pathname.replace(/\/+$/, ''))

  useEffect(() => {
    document.title = isStaffPage
      ? `${APP_NAME} | ${COMPANY_NAME}`
      : `${COMPANY_NAME} | IT services and support`
  }, [isStaffPage])

  // Authenticates via API, then routes user to the role-specific dashboard.
  const handleLogin = async (email, password, staySignedIn) => {
    try {
      const loggedInUser = await login(email, password, staySignedIn)
      navigate(dashboardPath(loggedInUser))
    } catch (error) {
      alert(error.message || 'Invalid credentials')
    }
  }

  // Avoid flashing staff routes before the stored session is validated. The public website never waits.
  if (isStaffPage && !authChecked) {
    return <div className="dashboard-page" style={{ minHeight: '100vh' }} />
  }

  return (
    <Routes>
      <Route path='/' element={<HomePage />} />
      <Route path='/request' element={<RequestPage />} />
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
      <Route
        path='/admin'
        element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" replace />}
      />
      <Route
        path='/employee'
        element={user?.role === 'employee' ? <EmployeeDashboard /> : <Navigate to="/login" replace />}
      />
      <Route path='*' element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
