import { Link, useParams } from 'react-router'
import { useCategory } from './hooks/useCategory'

function CategoryPage() {
  const params = useParams<{ id: string }>()
  const { category, loading, error, notFound } = useCategory(params.id)

  const backLink = (
    <Link to="/" className="font-medium text-green-600 hover:text-green-700">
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

  if (notFound || !category)
    return (
      <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
        <h1 className="text-3xl font-bold">Категорію не знайдено</h1>
        <p className="text-gray-500">
          Можливо, її видалили або посилання неправильне.
        </p>
        {backLink}
      </div>
    )

  return (
    <section className="flex flex-col items-start gap-6 px-6 py-16">
      {backLink}
      <h1 className="text-4xl font-bold">{category.name}</h1>
      <p className="text-gray-500">Товари цієї категорії скоро з'являться.</p>
    </section>
  )
}

export default CategoryPage
