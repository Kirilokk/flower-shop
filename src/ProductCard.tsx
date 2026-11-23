import type { ProductType } from './hooks/useProducts'

function ProductCard({
  product,
  categoryName,
}: {
  product: ProductType
  categoryName?: string
}) {
  return (
    <div className="rounded-xl border border-gray-200 px-6 py-8 text-center hover:border-green-600">
      <h2 className="font-medium text-gray-800">{product.name}</h2>
      {categoryName && (
        <p className="mt-1 text-sm text-gray-500">{categoryName}</p>
      )}
      <p className="mt-2 font-semibold text-green-700">
        {(product.price / 100).toFixed(2)} грн
      </p>
    </div>
  )
}

export default ProductCard
