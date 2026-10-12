import Category from './Category'
import { useCategories } from './hooks/useCategories'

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
    return (
      <p className="px-6 py-16 text-center text-gray-500">
        Категорій поки немає
      </p>
    )

  return (
    <section className="px-6 py-16">
      <ul className="grid grid-cols-4 gap-6 list-none">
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
