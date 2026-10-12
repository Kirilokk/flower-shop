import { useState } from 'react'
import { API_URL } from './api'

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
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-md border border-gray-300 px-4 py-2 focus:border-green-600 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-md bg-green-600 px-6 py-3 font-medium text-white hover:bg-green-700"
        >
          Увійти
        </button>
      </form>
    </div>
  )
}

export default LoginForm
