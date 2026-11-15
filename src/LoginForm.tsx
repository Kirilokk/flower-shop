import { useState } from 'react'
import { API_URL } from './api'
import Button from './ui/Button'
import FormField from './ui/FormField'
import Input from './ui/Input'

function tooManyAttemptsMessage(res: Response): string {
  const seconds = Number(res.headers.get('Retry-After'))
  if (!seconds) return 'Забагато спроб. Спробуйте пізніше'

  return `Забагато спроб. Спробуйте через ${Math.ceil(seconds / 60)} хв`
}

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
        if (res.status === 401) setError('Невірний пароль')
        else if (res.status === 429) setError(tooManyAttemptsMessage(res))
        else setError('Не вдалося увійти. Спробуйте пізніше')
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
        <FormField label="Пароль" error={error}>
          {(field) => (
            <Input
              {...field}
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          )}
        </FormField>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Входимо...' : 'Увійти'}
        </Button>
      </form>
    </div>
  )
}

export default LoginForm
