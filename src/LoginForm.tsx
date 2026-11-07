import { useState } from 'react'
import { API_URL } from './api'
import Button from './ui/Button'
import Input from './ui/Input'

function LoginForm({ onLoginSuccess }: { onLoginSuccess: () => void }) {
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault()
    if (submitting) return

    setSubmitting(true)
    setError('')

    try {
      const res = await fetch(`${API_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })

      if (!res.ok) {
        setError(
          res.status === 401
            ? 'Невірний пароль'
            : 'Не вдалося увійти. Спробуйте пізніше',
        )
        return
      }

      const data = await res.json()
      localStorage.setItem('token', data.access_token)
      onLoginSuccess()
    } catch {
      setError('Немає зʼєднання з сервером')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-sm flex-col gap-4 rounded-xl border border-gray-200 p-8"
      >
        <h1 className="text-center text-lg font-semibold">Вхід для адміна</h1>
        <div className="flex flex-col gap-1">
          <label htmlFor="password" className="text-sm font-medium">
            Пароль
          </label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={error !== ''}
            aria-describedby={error ? 'password-error' : undefined}
            className={error ? 'border-red-500' : ''}
          />
          {error && (
            <p
              id="password-error"
              role="alert"
              className="text-sm text-red-600"
            >
              {error}
            </p>
          )}
        </div>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Входимо...' : 'Увійти'}
        </Button>
      </form>
    </div>
  )
}

export default LoginForm
