import { beforeEach, describe, expect, it, vi } from 'vitest'
import { authFetch, getErrorCode, getErrorMessage, isTokenValid } from './api'
import { jsonResponse, makeToken } from './test/helpers'

describe('isTokenValid', () => {
  it('accepts a token that has not expired', () => {
    expect(isTokenValid(makeToken(3600))).toBe(true)
  })

  it('rejects an expired token', () => {
    expect(isTokenValid(makeToken(-60))).toBe(false)
  })

  it('rejects a missing token', () => {
    expect(isTokenValid(null)).toBe(false)
  })

  it.each(['garbage', 'a.b.c', 'a..c'])(
    'rejects a malformed token: %s',
    (token) => {
      expect(isTokenValid(token)).toBe(false)
    },
  )
})

describe('error helpers', () => {
  it('reads the error code from an Error message', () => {
    expect(getErrorCode(new Error('category_not_found'))).toBe(
      'category_not_found',
    )
  })

  it('has no code for non-Error values', () => {
    expect(getErrorCode('oops')).toBeUndefined()
  })

  it('maps a known code to its message', () => {
    expect(
      getErrorMessage(new Error('category_is_not_unique'), 'fallback'),
    ).toBe('Категорія з такою назвою вже існує')
  })

  it('falls back for an unknown code', () => {
    expect(getErrorMessage(new Error('something_else'), 'fallback')).toBe(
      'fallback',
    )
  })

  it('falls back for non-Error values', () => {
    expect(getErrorMessage(undefined, 'fallback')).toBe('fallback')
  })
})

describe('authFetch', () => {
  const fetchMock = vi.fn<typeof fetch>()
  const onLogout = vi.fn()

  beforeEach(() => {
    fetchMock.mockReset()
    onLogout.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })

  it('sends the bearer token and keeps the caller options', async () => {
    fetchMock.mockResolvedValue(jsonResponse(201, { id: 1 }))

    await authFetch('http://api.test/categories', 'jwt', onLogout, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    })

    expect(fetchMock).toHaveBeenCalledWith('http://api.test/categories', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer jwt',
      },
    })
  })

  it('returns the response on success', async () => {
    const response = jsonResponse(200, { ok: true })
    fetchMock.mockResolvedValue(response)

    await expect(authFetch('http://api.test/x', 'jwt', onLogout)).resolves.toBe(
      response,
    )
    expect(onLogout).not.toHaveBeenCalled()
  })

  it('throws the API error code', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(409, { code: 'category_has_products' }),
    )

    await expect(
      authFetch('http://api.test/x', 'jwt', onLogout),
    ).rejects.toThrow('category_has_products')
  })

  it('throws a generic error when the body has no code', async () => {
    fetchMock.mockResolvedValue(jsonResponse(500, { detail: 'boom' }))

    await expect(
      authFetch('http://api.test/x', 'jwt', onLogout),
    ).rejects.toThrow('Request failed')
  })

  it('logs out on 401', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(401, { detail: 'Invalid or expired token' }),
    )

    await expect(
      authFetch('http://api.test/x', 'jwt', onLogout),
    ).rejects.toThrow()
    expect(onLogout).toHaveBeenCalledOnce()
  })
})
