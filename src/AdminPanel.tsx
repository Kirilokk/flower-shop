import React, { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { useCategories } from './hooks/useCategories'
import Category from './Category'
import { authFetch } from './api'

interface AdminPanelProps {
  token: string
  onLogout: () => void
}

function AdminPanel({ token, onLogout }: AdminPanelProps) {
  const { categories, reload } = useCategories()
  const [error, setError] = useState<string | null>(null)

  const [name, setName] = useState('')

  async function handleDelete(category_id: number) {
    try {
      await authFetch(
        `http://localhost:8000/categories/${category_id}`,
        token,
        onLogout,
        {
          method: 'DELETE',
        },
      )
      reload()
    } catch {
      setError('Не вдалось видалити категорію')
    }
  }

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault()

    try {
      await authFetch('http://localhost:8000/categories', token, onLogout, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })
      setName('')
      reload()
    } catch {
      setError('Не вдалося створити категорію')
    }
  }

  return (
    <div className="px-6 py-16">
      <form onSubmit={handleSubmit} className="mb-12 flex max-w-md gap-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Назва категорії"
          className="flex-1 rounded-md border border-gray-300 px-4 py-2 focus:border-green-600 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-md bg-green-600 px-6 py-2 font-medium text-white hover:bg-green-700"
        >
          Додати категорію
        </button>
      </form>
      <p>{error}</p>
      <section>
        <ul className="grid grid-cols-4 gap-6 list-none">
          {categories.map((category) => (
            <li key={category.id} className="group relative">
              <Category name={category.name} />
              <button
                onClick={() => handleDelete(category.id)}
                aria-label={`Видалити категорію ${category.name}`}
                className="absolute top-2 right-2 rounded-full p-1.5 text-gray-400 opacity-0 transition-opacity hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export default AdminPanel
