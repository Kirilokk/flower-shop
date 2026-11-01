import { Trash2 } from 'lucide-react'
import { useProducts } from './hooks/useProducts'
import { API_URL, authFetch } from './api'
import useToast from './hooks/useToast'
import { useState } from 'react'
import ProductCard from './ProductCard'

function AdminProducts({
  token,
  onLogout,
}: {
  token: string
  onLogout: () => void
}) {
  const {
    products,
    loading: productsLoading,
    error: productsError,
    reload,
  } = useProducts()
  const { showToast } = useToast()
  const [name, setName] = useState('')

  async function handleDelete(productId: number) {
    try {
      await authFetch(`${API_URL}/products/${productId}`, token, onLogout, {
        method: 'DELETE',
      })
      reload()
      showToast('success', 'Товар видалено!')
    } catch {
      showToast('error', 'Не вдалось видалити товар! Спробуйте пізніше')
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
      <section>{renderProducts()}</section>
    </>
  )
}

export default AdminProducts
