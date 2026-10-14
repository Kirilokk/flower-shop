import { Link } from 'react-router'

function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
      <h1 className="text-3xl font-bold">Сторінку не знайдено</h1>
      <p className="text-gray-500">
        Можливо, адресу введено неправильно або сторінку видалили.
      </p>
      <Link
        to="/"
        className="bg-green-600 text-white px-6 py-3 rounded-md font-medium hover:bg-green-700"
      >
        На головну
      </Link>
    </div>
  )
}

export default NotFound
