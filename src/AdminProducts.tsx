import { Trash2 } from 'lucide-react'
import { useProducts } from './hooks/useProducts'
import { API_URL, authFetch, getErrorCode, getErrorMessage } from './api'
import useToast from './hooks/useToast'
import { useState } from 'react'
import ProductCard from './ProductCard'
import type { CategoryType } from './hooks/useCategories'
import Button from './ui/Button'
import FormField from './ui/FormField'
import Input from './ui/Input'
import { inputClassName } from './ui/inputStyles'
import { cardGridClassName } from './ui/gridStyles'

type FormErrors = { name?: string; price?: string; category?: string }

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
  const [errors, setErrors] = useState<FormErrors>({})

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

  function clearError(field: keyof FormErrors) {
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  function validate(trimmedName: string, trimmedPrice: string): FormErrors {
    const result: FormErrors = {}

    if (!trimmedName) result.name = 'Введіть назву товару'
    else if (trimmedName.length > 255)
      result.name = 'Назва не може бути довшою за 255 символів'

    if (!/^\d+([.,]\d{1,2})?$/.test(trimmedPrice))
      result.price = 'Введіть ціну, наприклад 120 або 120,50'

    if (!categoryId) result.category = 'Оберіть категорію'

    return result
  }

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault()
    if (submitting) return

    const trimmedName = name.trim()
    const trimmedPrice = price.trim()

    const validationErrors = validate(trimmedName, trimmedPrice)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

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
    } catch (error) {
      // Помилка про введене значення — під поле, системна — у toast
      switch (getErrorCode(error)) {
        case 'product_is_not_unique':
          setErrors({ name: getErrorMessage(error, '') })
          break
        case 'category_not_found':
          setErrors({ category: getErrorMessage(error, '') })
          break
        default:
          showToast('error', 'Не вдалося створити продукт! Спробуйте пізніше')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const categoryNames = new Map(categories.map((c) => [c.id, c.name]))

  function renderProducts() {
    if (productsLoading)
      return <p className="py-8 text-center text-gray-500">Завантаження...</p>

    if (productsError) {
      return (
        <div className="flex flex-col items-center gap-4 py-8 text-center">
          <p className="text-red-600">{productsError}</p>
          <Button onClick={reload}>Спробувати ще раз</Button>
        </div>
      )
    }

    if (products.length === 0)
      return (
        <p className="py-8 text-center text-gray-500">Продуктів поки немає</p>
      )

    return (
      <ul className={cardGridClassName}>
        {products.map((product) => (
          <li key={product.id} className="group relative">
            <ProductCard
              product={product}
              categoryName={categoryNames.get(product.category_id)}
            />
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
        noValidate
        className="mb-12 flex max-w-md flex-wrap items-start gap-3"
      >
        <FormField label="Назва товару" error={errors.name} className="w-full">
          {(field) => (
            <Input
              {...field}
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                clearError('name')
              }}
            />
          )}
        </FormField>
        <FormField label="Ціна, грн" error={errors.price} className="w-28">
          {(field) => (
            <Input
              {...field}
              required
              type="text"
              inputMode="decimal"
              value={price}
              onChange={(e) => {
                setPrice(e.target.value)
                clearError('price')
              }}
            />
          )}
        </FormField>
        <FormField
          label="Категорія"
          error={errors.category}
          className="min-w-0 flex-1"
        >
          {(field) => (
            <select
              {...field}
              required
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value)
                clearError('category')
              }}
              className={`${inputClassName} bg-white`}
            >
              <option value="">Оберіть категорію</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <Button type="submit" size="sm" disabled={submitting} className="mt-6">
          Додати Продукт
        </Button>
      </form>
      <section>{renderProducts()}</section>
    </>
  )
}

export default AdminProducts
