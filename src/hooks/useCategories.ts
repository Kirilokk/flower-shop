import { useCallback, useEffect, useState } from 'react'

interface CategoryType {
  id: number
  name: string
}

export function useCategories() {
  const [categories, setCategories] = useState<CategoryType[]>([])

  const reload = useCallback(async () => {
    try {
      const res = await fetch('http://localhost:8000/categories')
      const json = await res.json()
      setCategories(json)
    } catch (error) {
      console.error('Failed to fetch categories:', error)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount is intentional here
    reload()
  }, [reload])

  return { categories, reload }
}
