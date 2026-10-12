import { useCallback, useEffect, useState } from 'react'
import { API_URL } from '../api'

export interface CategoryType {
  id: number
  name: string
}

export function useCategories() {
  const [categories, setCategories] = useState<CategoryType[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const res = await fetch(`${API_URL}/categories`)

      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      setCategories(json)
    } catch (err) {
      setError('Не вдалось завантажити категорії')
      console.error('Failed to fetch categories:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount is intentional here
    reload()
  }, [reload])

  return { categories, loading, error, reload }
}
