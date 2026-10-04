import { useState } from 'react'
import AdminPanel from './AdminPanel'
import LoginForm from './LoginForm'

function AdminApp() {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('token'),
  )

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
