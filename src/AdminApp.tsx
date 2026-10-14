import { useState } from 'react'
import AdminPanel from './AdminPanel'
import LoginForm from './LoginForm'
import { isTokenValid } from './api'

function AdminApp() {
  const [token, setToken] = useState<string | null>(() => {
    const saved = localStorage.getItem('token')
    if (isTokenValid(saved)) return saved
    localStorage.removeItem('token')
    return null
  })

  function handleLogout() {
    localStorage.removeItem('token')
    setToken(null)
  }

  return token ? (
    <AdminPanel token={token} onLogout={handleLogout} />
  ) : (
    <LoginForm onLoginSuccess={() => setToken(localStorage.getItem('token'))} />
  )
}

export default AdminApp
