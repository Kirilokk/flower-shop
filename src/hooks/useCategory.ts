import { useEffect, useState } from 'react'
import { API_URL } from '../api'
import type { CategoryType } from './useCategories'

export function useCategory(id: string | undefined) {
  const [category, setCategory] = useState<CategoryType | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [notFound, setNotFound] = useState<boolean>(false)

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- reset state when id changes */
    setCategory(null)
    setError(null)
    setNotFound(false)

    if (!id) {
      setNotFound(true)
      setLoading(false)
      return
    }

    setLoading(true)
    /* eslint-enable react-hooks/set-state-in-effect */

    const controller = new AbortController()

    async function load() {
      try {
        const res = await fetch(`${API_URL}/categories/${id}`, {
          signal: controller.signal,
        })

        if (res.status === 404 || res.status === 422) {
          setNotFound(true)
          return
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`)

        setCategory(await res.json())
      } catch (err) {
        if (controller.signal.aborted) return
        setError('Не вдалось завантажити категорію')
        console.error('Failed to fetch category:', err)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()

    return () => controller.abort()
  }, [id])

  return { category, loading, error, notFound }
}
