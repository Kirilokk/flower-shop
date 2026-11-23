import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse } from '../test/helpers'
import { useCategories } from './useCategories'

const fetchMock = vi.fn<typeof fetch>()
const categories = [
  { id: 1, name: 'Квіти' },
  { id: 2, name: 'Вазони' },
]

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('useCategories', () => {
  it('starts in the loading state', () => {
    fetchMock.mockReturnValue(new Promise(() => {}))

    const { result } = renderHook(() => useCategories())

    expect(result.current.loading).toBe(true)
    expect(result.current.categories).toEqual([])
    expect(result.current.error).toBeNull()
  })

  it('loads categories', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, categories))

    const { result } = renderHook(() => useCategories())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.categories).toEqual(categories)
    expect(result.current.error).toBeNull()
    expect(fetchMock).toHaveBeenCalledWith('http://api.test/categories')
  })

  it('reports an error on a failed response', async () => {
    fetchMock.mockResolvedValue(jsonResponse(500))

    const { result } = renderHook(() => useCategories())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe('Не вдалось завантажити категорії')
    expect(result.current.categories).toEqual([])
  })

  it('reports an error when the network fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    const { result } = renderHook(() => useCategories())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe('Не вдалось завантажити категорії')
  })

  it('reloads the data and clears the error', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(500))
      .mockResolvedValueOnce(jsonResponse(200, categories))
    const { result } = renderHook(() => useCategories())
    await waitFor(() => expect(result.current.error).not.toBeNull())

    await act(async () => {
      await result.current.reload()
    })

    expect(result.current.error).toBeNull()
    expect(result.current.categories).toEqual(categories)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})
