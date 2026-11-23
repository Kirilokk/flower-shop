import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AuthProvider from './AuthProvider'
import LoginForm from './LoginForm'
import { jsonResponse } from './test/helpers'

const fetchMock = vi.fn<typeof fetch>()

function renderLogin(
  entry: string | { pathname: string; state: object } = '/admin/login',
) {
  render(
    <MemoryRouter initialEntries={[entry]}>
      <AuthProvider>
        <Routes>
          <Route path="/admin/login" element={<LoginForm />} />
          <Route path="/admin" element={<p>Admin page</p>} />
          <Route path="/admin/products" element={<p>Products page</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

async function submitPassword(password = 'secret') {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Пароль'), password)
  await user.click(screen.getByRole('button', { name: 'Увійти' }))
}

beforeEach(() => {
  localStorage.clear()
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

describe('LoginForm', () => {
  it('sends the password to the login endpoint', async () => {
    fetchMock.mockResolvedValue(jsonResponse(401))
    renderLogin()

    await submitPassword('secret')

    await screen.findByRole('alert')
    expect(fetchMock).toHaveBeenCalledWith(
      'http://api.test/admin/login',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ password: 'secret' }),
      }),
    )
  })

  it('stores the token and redirects to the admin page on success', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { access_token: 'jwt-token' }),
    )
    renderLogin()

    await submitPassword()

    expect(await screen.findByText('Admin page')).toBeInTheDocument()
    expect(localStorage.getItem('token')).toBe('jwt-token')
  })

  it('redirects back to the page the user came from', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { access_token: 'jwt-token' }),
    )
    renderLogin({
      pathname: '/admin/login',
      state: { from: { pathname: '/admin/products' } },
    })

    await submitPassword()

    expect(await screen.findByText('Products page')).toBeInTheDocument()
  })

  it('shows an error under the field on a wrong password', async () => {
    fetchMock.mockResolvedValue(jsonResponse(401))
    renderLogin()

    await submitPassword()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Невірний пароль',
    )
    expect(screen.getByLabelText('Пароль')).toBeInvalid()
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('shows the wait time in minutes when rate limited', async () => {
    fetchMock.mockResolvedValue(jsonResponse(429, {}, { 'Retry-After': '840' }))
    renderLogin()

    await submitPassword()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Спробуйте через 14 хв',
    )
  })

  it('shows a generic rate limit message without Retry-After', async () => {
    fetchMock.mockResolvedValue(jsonResponse(429))
    renderLogin()

    await submitPassword()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Забагато спроб. Спробуйте пізніше',
    )
  })

  it('shows a generic error on a server failure', async () => {
    fetchMock.mockResolvedValue(jsonResponse(500))
    renderLogin()

    await submitPassword()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Не вдалося увійти',
    )
  })

  it('shows a connection error when the network fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    renderLogin()

    await submitPassword()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Немає зʼєднання з сервером',
    )
  })

  it('disables the button while the request is in flight', async () => {
    let respond: (response: Response) => void = () => {}
    fetchMock.mockReturnValue(new Promise((resolve) => (respond = resolve)))
    renderLogin()

    await submitPassword()

    expect(
      await screen.findByRole('button', { name: 'Входимо...' }),
    ).toBeDisabled()

    respond(jsonResponse(401))

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Увійти' })).toBeEnabled()
  })
})
