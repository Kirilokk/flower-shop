import Category from './Category'
import { useCategories } from './hooks/useCategories'
import Button from './ui/Button'
import { cardGridClassName } from './ui/gridStyles'

function Categories() {
  const { categories, loading, error, reload } = useCategories()

  if (loading)
    return (
      <p className="px-6 py-16 text-center text-gray-500">Завантаження...</p>
    )

  if (error) {
    return (
      <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
        <p>Помилка: {error}</p>
        <Button onClick={reload}>Спробувати ще раз</Button>
      </div>
    )
  }

  if (categories.length === 0)
    return (
      <p className="px-6 py-16 text-center text-gray-500">
        Категорій поки немає
      </p>
    )

  return (
    <section className="px-6 py-16">
      <ul className={cardGridClassName}>
        {categories.map((category) => (
          <li key={category.id}>
            <Category id={category.id} name={category.name} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Categories
