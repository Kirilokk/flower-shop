import { useEffect, useState } from 'react'
import { API_URL } from '../api'

export interface ProductType {
  id: number
  name: string
  price: number
  category_id: number
}

export function useProducts(categoryId?: number) {
  const [products, setProducts] = useState<ProductType[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState<number>(0)

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- reset state when the request restarts */
    setLoading(true)
    setError(null)
    /* eslint-enable react-hooks/set-state-in-effect */

    const controller = new AbortController()
    const query = categoryId === undefined ? '' : `?category_id=${categoryId}`

    async function load() {
      try {
        const res = await fetch(`${API_URL}/products${query}`, {
          signal: controller.signal,
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)

        setProducts(await res.json())
      } catch (err) {
        if (controller.signal.aborted) return
        setError('Не вдалось завантажити товари')
        console.error('Failed to fetch products:', err)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()

    return () => controller.abort()
  }, [categoryId, reloadKey])

  function reload() {
    setReloadKey((key) => key + 1)
  }

  return { products, loading, error, reload }
}
