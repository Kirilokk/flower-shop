import Category from './Category'

function Categories() {
  const categoryNames = ['Насіння', 'Декоративні рослини', 'Вазони', 'Саджанці']

  return (
    <section className="px-6 py-16">
      <ul className="grid grid-cols-4 gap-6 list-none">
        {categoryNames.map((name) => (
          <li key={name}>
            <Category name={name} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Categories
