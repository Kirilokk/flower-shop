import Category from './Category'
import { useCategories } from './hooks/useCategories'

function Categories() {
  const { categories } = useCategories()

  return (
    <section className="px-6 py-16">
      <ul className="grid grid-cols-4 gap-6 list-none">
        {categories.map((category) => (
          <li key={category.id}>
            <Category name={category.name} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Categories
