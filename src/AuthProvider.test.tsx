import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AuthProvider from './AuthProvider'
import useAuth from './hooks/useAuth'
import useAuthFetch from './hooks/useAuthFetch'
import { jsonResponse, makeToken } from './test/helpers'

const fetchMock = vi.fn<typeof fetch>()

function wrapper({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>
}

function renderAuth() {
  return renderHook(() => ({ auth: useAuth(), authFetch: useAuthFetch() }), {
    wrapper,
  })
}

beforeEach(() => {
  localStorage.clear()
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

describe('AuthProvider', () => {
  it('starts logged out without a saved token', () => {
    const { result } = renderAuth()

    expect(result.current.auth.token).toBeNull()
  })

  it('restores a valid saved token', () => {
    const token = makeToken(3600)
    localStorage.setItem('token', token)

    const { result } = renderAuth()

    expect(result.current.auth.token).toBe(token)
  })

  it('drops an expired saved token', () => {
    localStorage.setItem('token', makeToken(-60))

    const { result } = renderAuth()

    expect(result.current.auth.token).toBeNull()
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('stores the token on login and removes it on logout', () => {
    const { result } = renderAuth()
    const token = makeToken()

    act(() => result.current.auth.login(token))
    expect(result.current.auth.token).toBe(token)
    expect(localStorage.getItem('token')).toBe(token)

    act(() => result.current.auth.logout())
    expect(result.current.auth.token).toBeNull()
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('throws when useAuth is used outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => renderHook(() => useAuth())).toThrow('No context')
  })
})

describe('useAuthFetch', () => {
  it('sends the current token', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200))
    const { result } = renderAuth()
    const token = makeToken()
    act(() => result.current.auth.login(token))

    await result.current.authFetch('http://api.test/categories')

    expect(fetchMock).toHaveBeenCalledWith('http://api.test/categories', {
      headers: { Authorization: `Bearer ${token}` },
    })
  })

  it('refuses to call the API without a token', () => {
    const { result } = renderAuth()

    expect(() =>
      result.current.authFetch('http://api.test/categories'),
    ).toThrow('not_authenticated')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('logs the user out when the API answers 401', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(401, { detail: 'Invalid or expired token' }),
    )
    const { result } = renderAuth()
    act(() => result.current.auth.login(makeToken()))

    await expect(
      result.current.authFetch('http://api.test/categories'),
    ).rejects.toThrow()

    await waitFor(() => expect(result.current.auth.token).toBeNull())
    expect(localStorage.getItem('token')).toBeNull()
  })
})
