import { Link, useParams } from 'react-router'
import { useCategory } from './hooks/useCategory'
import { useProducts } from './hooks/useProducts'
import NotFound from './NotFound'
import ProductCard from './ProductCard'
import Button from './ui/Button'
import { cardGridClassName } from './ui/gridStyles'

function CategoryPage() {
  const params = useParams<{ id: string }>()
  const categoryId = Number(params.id)
  const { category, loading, error, notFound } = useCategory(params.id)
  const {
    products,
    loading: productsLoading,
    error: productsError,
    reload,
  } = useProducts(categoryId)

  const backLink = (
    <Link to="/" className="font-medium text-green-700 hover:text-green-800">
      ← До каталогу
    </Link>
  )

  if (loading)
    return (
      <p className="px-6 py-16 text-center text-gray-500">Завантаження...</p>
    )

  if (error)
    return (
      <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
        <p className="text-red-600">{error}</p>
        {backLink}
      </div>
    )

  if (notFound || !category) return <NotFound />

  function renderProducts() {
    if (productsLoading)
      return (
        <p className="w-full py-8 text-center text-gray-500">
          Завантаження товарів...
        </p>
      )

    if (productsError)
      return (
        <div className="flex w-full flex-col items-center gap-4 py-8 text-center">
          <p className="text-red-600">{productsError}</p>
          <Button onClick={reload}>Спробувати ще раз</Button>
        </div>
      )

    if (products.length === 0)
      return (
        <p className="w-full py-8 text-center text-gray-500">
          У цій категорії поки немає товарів
        </p>
      )

    return (
      <ul className={`${cardGridClassName} w-full`}>
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section className="flex flex-col items-start gap-6 px-6 py-16">
      <title>{`${category.name} — Садово-Огородній Центр`}</title>
      {backLink}
      <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
        {category.name}
      </h1>
      {renderProducts()}
    </section>
  )
}

export default CategoryPage
