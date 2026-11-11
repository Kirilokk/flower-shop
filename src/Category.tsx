import { Link } from 'react-router'

interface CategoryProps {
  id: number
  name: string
  //...
}

function Category({ id, name }: CategoryProps) {
  return (
    <div className="relative rounded-xl border border-gray-200 px-6 py-8 text-center hover:border-green-600">
      <Link
        to={`/category/${id}`}
        className="font-medium text-gray-800 after:absolute after:inset-0 hover:text-green-600"
      >
        {name}
      </Link>
    </div>
  )
}

export default Category
