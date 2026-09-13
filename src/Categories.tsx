import Category from './Category'
import { useState, useEffect } from 'react'

interface CategoryType {
  id: number
  name: string
}

function Categories() {
  const [data, setData] = useState<CategoryType[]>([])

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch('http://localhost:8000/categories')
        const json = await res.json()
        setData(json)
      } catch (error) {
        console.error('Failed to fetch data:', error)
      }
    }

    loadCategories()
  }, [])

  return (
    <section className="px-6 py-16">
      <ul className="grid grid-cols-4 gap-6 list-none">
        {data.map((category) => (
          <li key={category.id}>
            <Category name={category.name} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Categories
