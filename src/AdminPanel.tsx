import React, { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { useCategories } from './hooks/useCategories'
import Category from './Category'
import { API_URL, authFetch } from './api'
import useToast from './hooks/useToast'
import AdminProducts from './AdminProducts'

interface AdminPanelProps {
  token: string
  onLogout: () => void
}

function AdminPanel({ token, onLogout }: AdminPanelProps) {
  const { categories, loading, error, reload } = useCategories()
  const { showToast } = useToast()

  const [name, setName] = useState('')

  async function handleDelete(category_id: number) {
    try {
      await authFetch(`${API_URL}/categories/${category_id}`, token, onLogout, {
        method: 'DELETE',
      })
      reload()
      showToast('success', 'Категорію видалено!')
    } catch {
      showToast('error', 'Не вдалось видалити категорію! Спробуйте пізніше')
    }
  }

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault()

    try {
      await authFetch(`${API_URL}/categories`, token, onLogout, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })
      setName('')
      showToast('success', 'Категорію створено!')
      reload()
    } catch {
      showToast('error', 'Не вдалося створити категорію! Спробуйте пізніше')
    }
  }

  function renderCategories() {
    if (loading)
      return (
        <p className="px-6 py-16 text-center text-gray-500">Завантаження...</p>
      )

    if (error) {
      return (
        <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
          <p>{error}</p>
          <button
            onClick={reload}
            className="bg-green-600 text-white px-6 py-3 rounded-md font-medium hover:bg-green-700"
          >
            Спробувати ще раз
          </button>
        </div>
      )
    }

    if (categories.length === 0)
      return <p className="text-center text-gray-500">Категорій поки немає</p>

    return (
      <ul className="grid grid-cols-4 gap-6 list-none">
        {categories.map((category) => (
          <li key={category.id} className="group relative">
            <Category id={category.id} name={category.name} />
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
    )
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
      <h2 className="mt-16 mb-6 text-2xl font-bold">Категорії</h2>
      <section>{renderCategories()}</section>
      <AdminProducts
        categories={categories}
        token={token}
        onLogout={onLogout}
      />
    </div>
  )
}

export default AdminPanel
