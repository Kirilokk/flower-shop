import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse } from '../test/helpers'
import { useCategory } from './useCategory'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('useCategory', () => {
  it('is not found without an id and does not call the API', async () => {
    const { result } = renderHook(() => useCategory(undefined))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.notFound).toBe(true)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('loads a category by id', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { id: 2, name: 'Вазони' }))

    const { result } = renderHook(() => useCategory('2'))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.category).toEqual({ id: 2, name: 'Вазони' })
    expect(fetchMock).toHaveBeenCalledWith(
      'http://api.test/categories/2',
      expect.anything(),
    )
  })

  it.each([404, 422])('is not found on status %i', async (status) => {
    fetchMock.mockResolvedValue(jsonResponse(status))

    const { result } = renderHook(() => useCategory('999'))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.notFound).toBe(true)
    expect(result.current.error).toBeNull()
  })

  it('reports an error on a server failure', async () => {
    fetchMock.mockResolvedValue(jsonResponse(500))

    const { result } = renderHook(() => useCategory('2'))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe('Не вдалось завантажити категорію')
    expect(result.current.notFound).toBe(false)
  })

  it('refetches when the id changes', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(200, { id: 1, name: 'Квіти' }))
      .mockResolvedValueOnce(jsonResponse(200, { id: 2, name: 'Вазони' }))
    const { result, rerender } = renderHook(({ id }) => useCategory(id), {
      initialProps: { id: '1' },
    })
    await waitFor(() => expect(result.current.category?.name).toBe('Квіти'))

    rerender({ id: '2' })

    await waitFor(() => expect(result.current.category?.name).toBe('Вазони'))
  })
})
