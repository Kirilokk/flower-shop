import { Link } from 'react-router'

interface CategoryProps {
  id: number
  name: string
  //...
}

function Category({ id, name }: CategoryProps) {
  return (
    <div className="rounded-xl border border-gray-200 px-6 py-8 text-center hover:border-green-600">
      <Link
        to={`/category/${id}`}
        className="font-medium text-gray-800 hover:text-green-600"
      >
        {name}
      </Link>
    </div>
  )
}

export default Category
