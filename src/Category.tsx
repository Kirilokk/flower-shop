interface CategoryProps {
  name: string
  //...
}

function Category({ name }: CategoryProps) {
  return (
    <div className="rounded-xl border border-gray-200 px-6 py-8 text-center hover:border-green-600">
      <a
        href={`/${name}`}
        className="font-medium text-gray-800 hover:text-green-600"
      >
        {name}
      </a>
    </div>
  )
}

export default Category
