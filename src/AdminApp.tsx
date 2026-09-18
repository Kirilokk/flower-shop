import { useState } from 'react'
import AdminPanel from './AdminPanel'
import LoginForm from './LoginForm'

function AdminApp() {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('token'),
  )

  return token ? (
    <AdminPanel token={token} />
  ) : (
    <LoginForm onLoginSuccess={() => setToken(localStorage.getItem('token'))} />
  )
}

export default AdminApp
