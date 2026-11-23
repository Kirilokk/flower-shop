import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import AuthProvider from './AuthProvider'
import RequireAuth from './RequireAuth'
import { makeToken } from './test/helpers'

function LoginPage() {
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } } | null)?.from
    ?.pathname

  return <p>Login page, from: {from ?? 'nowhere'}</p>
}

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route path="/admin/login" element={<LoginPage />} />
          <Route path="/admin" element={<RequireAuth />}>
            <Route index element={<p>Secret admin page</p>} />
            <Route path="products" element={<p>Secret products page</p>} />
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  localStorage.clear()
})

describe('RequireAuth', () => {
  it('redirects to the login page without a token', () => {
    renderAt('/admin')

    expect(screen.getByText(/Login page/)).toBeInTheDocument()
    expect(screen.queryByText('Secret admin page')).not.toBeInTheDocument()
  })

  it('remembers where the user was going', () => {
    renderAt('/admin/products')

    expect(
      screen.getByText('Login page, from: /admin/products'),
    ).toBeInTheDocument()
  })

  it('redirects when the saved token has expired', () => {
    localStorage.setItem('token', makeToken(-60))

    renderAt('/admin')

    expect(screen.getByText(/Login page/)).toBeInTheDocument()
  })

  it('shows the protected page with a valid token', () => {
    localStorage.setItem('token', makeToken(3600))

    renderAt('/admin')

    expect(screen.getByText('Secret admin page')).toBeInTheDocument()
  })

  it('protects nested admin routes too', () => {
    localStorage.setItem('token', makeToken(3600))

    renderAt('/admin/products')

    expect(screen.getByText('Secret products page')).toBeInTheDocument()
  })
})
