import { useParams } from 'react-router'

function CategoryPage() {
  let params = useParams<{ id: string }>()

  return <div>Hello, Category Page {params.id}!</div>
}

export default CategoryPage
