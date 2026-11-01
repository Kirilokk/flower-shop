import { Trash2 } from 'lucide-react'
import { useProducts } from './hooks/useProducts'
import { API_URL, authFetch } from './api'
import useToast from './hooks/useToast'
import { useState } from 'react'
import ProductCard from './ProductCard'
import type { CategoryType } from './hooks/useCategories'

function AdminProducts({
  token,
  onLogout,
  categories,
}: {
  token: string
  onLogout: () => void
  categories: CategoryType[]
}) {
  const {
    products,
    loading: productsLoading,
    error: productsError,
    reload,
  } = useProducts()
  const { showToast } = useToast()

  // Product form state
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleDelete(productId: number) {
    try {
      await authFetch(`${API_URL}/products/${productId}`, token, onLogout, {
        method: 'DELETE',
      })
      reload()
      showToast('success', 'Продукт видалено!')
    } catch {
      showToast('error', 'Не вдалось видалити продукт! Спробуйте пізніше')
    }
  }

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault()

    const trimmedName = name.trim()
    const trimmedPrice = price.trim()
    if (!trimmedName || !/^\d+([.,]\d{1,2})?$/.test(trimmedPrice)) {
      showToast('error', 'Перевірте назву та ціну (наприклад, 120 або 120,50)')
      return
    }
    const priceInKopecks = Math.round(
      Number(trimmedPrice.replace(',', '.')) * 100,
    )

    setSubmitting(true)
    try {
      await authFetch(`${API_URL}/products`, token, onLogout, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          price: priceInKopecks,
          category_id: Number(categoryId),
        }),
      })
      setName('')
      setPrice('')
      setCategoryId('')
      showToast('success', 'Продукт створено!')
      reload()
    } catch {
      showToast('error', 'Не вдалося створити продукт! Спробуйте пізніше')
    } finally {
      setSubmitting(false)
    }
  }

  function renderProducts() {
    if (productsLoading)
      return <p className="py-8 text-center text-gray-500">Завантаження...</p>

    if (productsError) {
      return (
        <div className="flex flex-col items-center gap-4 py-8 text-center">
          <p className="text-red-600">{productsError}</p>
          <button
            onClick={reload}
            className="cursor-pointer rounded-md bg-green-700 px-6 py-3 font-medium text-white hover:bg-green-800"
          >
            Спробувати ще раз
          </button>
        </div>
      )
    }

    if (products.length === 0)
      return (
        <p className="py-8 text-center text-gray-500">Продуктів поки немає</p>
      )

    return (
      <ul className="grid grid-cols-4 gap-6 list-none">
        {products.map((product) => (
          <li key={product.id} className="group relative">
            <ProductCard product={product} />
            <button
              onClick={() => handleDelete(product.id)}
              aria-label={`Видалити продукт ${product.name}`}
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
    <>
      <h2 className="mt-16 mb-6 text-2xl font-bold">Продукти</h2>
      <form
        onSubmit={handleSubmit}
        className="mb-12 flex max-w-md flex-wrap gap-3"
      >
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Назва товару"
          aria-label="Назва товару"
          className="w-full rounded-md border border-gray-300 px-4 py-2 focus:border-green-600 focus:outline-none"
        />
        <input
          required
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Ціна, грн"
          aria-label="Ціна в гривнях"
          type="text"
          inputMode="decimal"
          className="w-28 rounded-md border border-gray-300 px-4 py-2 focus:border-green-600 focus:outline-none"
        />
        <select
          required
          value={categoryId}
          aria-label="Категорія"
          onChange={(e) => setCategoryId(e.target.value)}
          className="min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-4 py-2 focus:border-green-600 focus:outline-none"
        >
          <option value="">Оберіть категорію</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={submitting}
          className="cursor-pointer rounded-md bg-green-600 px-6 py-2 font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Додати Продукт
        </button>
      </form>
      <section>{renderProducts()}</section>
    </>
  )
}

export default AdminProducts
