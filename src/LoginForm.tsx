import { useState } from 'react'
import { API_URL } from './api'
import Button from './ui/Button'
import Input from './ui/Input'

function LoginForm({ onLoginSuccess }: { onLoginSuccess: () => void }) {
  const [password, setPassword] = useState('')

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault()

    const res = await fetch(`${API_URL}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })

    if (!res.ok) {
      console.error('Login failed')
      return
    }

    const data = await res.json()
    localStorage.setItem('token', data.access_token)
    onLoginSuccess()
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-sm flex-col gap-4 rounded-xl border border-gray-200 p-8"
      >
        <h1 className="text-center text-lg font-semibold">Вхід для адміна</h1>
        <Input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit">Увійти</Button>
      </form>
    </div>
  )
}

export default LoginForm
