import React, { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { useCategories } from './hooks/useCategories'
import Category from './Category'
import { API_URL, authFetch, getErrorCode, getErrorMessage } from './api'
import useToast from './hooks/useToast'
import AdminProducts from './AdminProducts'
import Button from './ui/Button'
import Input from './ui/Input'

interface AdminPanelProps {
  token: string
  onLogout: () => void
}

function AdminPanel({ token, onLogout }: AdminPanelProps) {
  const { categories, loading, error, reload } = useCategories()
  const { showToast } = useToast()

  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [categoryFormError, setCategoryFormError] = useState('')

  async function handleDelete(category_id: number) {
    try {
      await authFetch(`${API_URL}/categories/${category_id}`, token, onLogout, {
        method: 'DELETE',
      })
      reload()
      showToast('success', 'Категорію видалено!')
    } catch (error) {
      console.error('Failed to delete category:', error)
      showToast(
        'error',
        getErrorMessage(
          error,
          'Не вдалось видалити категорію! Спробуйте пізніше',
        ),
      )
    }
  }

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault()
    if (submitting) return

    const trimmed = name.trim()

    if (!trimmed) {
      setCategoryFormError('Введіть назву категорії')
      return
    }

    if (trimmed.length > 255) {
      setCategoryFormError('Назва не може бути довшою за 255 символів')
      return
    }

    setSubmitting(true)
    setCategoryFormError('')

    try {
      await authFetch(`${API_URL}/categories`, token, onLogout, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed }),
      })
      setName('')
      showToast('success', 'Категорію створено!')
      reload()
    } catch (error) {
      // Handle form validation error, then system erorrs in toasts
      if (getErrorCode(error) === 'category_is_not_unique') {
        setCategoryFormError(getErrorMessage(error, ''))
      } else {
        showToast(
          'error',
          getErrorMessage(
            error,
            'Не вдалося створити категорію! Спробуйте пізніше',
          ),
        )
      }
    } finally {
      setSubmitting(false)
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
          <Button onClick={reload}>Спробувати ще раз</Button>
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
        <div className="flex flex-1 flex-col gap-1">
          <label htmlFor="category-name" className="text-sm font-medium">
            Назва категорії
          </label>
          <Input
            id="category-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setCategoryFormError('')
            }}
            aria-invalid={categoryFormError !== ''}
            aria-describedby={
              categoryFormError ? 'category-name-error' : undefined
            }
            className={categoryFormError ? 'border-red-500' : ''}
          />
          {categoryFormError && (
            <p
              id="category-name-error"
              role="alert"
              className="text-sm text-red-600"
            >
              {categoryFormError}
            </p>
          )}
        </div>
        <Button
          disabled={submitting}
          type="submit"
          size="sm"
          className="self-start mt-7"
        >
          Додати категорію
        </Button>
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
