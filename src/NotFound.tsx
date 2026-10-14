import { Link } from 'react-router'
import NotFoundIllustration from './NotFoundIllustration'

function NotFound() {
  return (
    <div className="flex flex-col items-center gap-6 px-6 py-12 text-center">
      <NotFoundIllustration />
      <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
        Помилка 404
      </p>
      <h1 className="text-5xl font-extrabold">Сторінку не знайдено</h1>
      <p className="max-w-md text-lg text-gray-500">
        Можливо, адресу введено неправильно або сторінку видалили. Повернімося
        до каталогу.
      </p>
      <Link
        to="/"
        className="bg-green-700 text-white px-6 py-3 rounded-md font-medium hover:bg-green-800"
      >
        На головну
      </Link>
    </div>
  )
}

export default NotFound
