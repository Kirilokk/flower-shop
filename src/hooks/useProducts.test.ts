import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse } from '../test/helpers'
import { useProducts } from './useProducts'

const fetchMock = vi.fn<typeof fetch>()
const products = [{ id: 1, name: 'Троянда', price: 1500, category_id: 2 }]

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('useProducts', () => {
  it('loads all products without a filter', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, products))

    const { result } = renderHook(() => useProducts())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.products).toEqual(products)
    expect(fetchMock).toHaveBeenCalledWith(
      'http://api.test/products',
      expect.anything(),
    )
  })

  it('filters by category', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, products))

    const { result } = renderHook(() => useProducts(2))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(fetchMock).toHaveBeenCalledWith(
      'http://api.test/products?category_id=2',
      expect.anything(),
    )
  })

  it('refetches when the category changes', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, products))
    const { result, rerender } = renderHook(({ id }) => useProducts(id), {
      initialProps: { id: 1 },
    })
    await waitFor(() => expect(result.current.loading).toBe(false))

    rerender({ id: 2 })

    await waitFor(() =>
      expect(fetchMock).toHaveBeenLastCalledWith(
        'http://api.test/products?category_id=2',
        expect.anything(),
      ),
    )
  })

  it('reports an error on a failed response', async () => {
    fetchMock.mockResolvedValue(jsonResponse(500))

    const { result } = renderHook(() => useProducts())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe('Не вдалось завантажити товари')
    expect(result.current.products).toEqual([])
  })

  it('reloads on demand', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, products))
    const { result } = renderHook(() => useProducts())
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => result.current.reload())

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
  })
})
