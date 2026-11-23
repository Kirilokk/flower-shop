import { Link } from 'react-router'
import NotFoundIllustration from './NotFoundIllustration'
import { buttonClassName } from './ui/buttonStyles'

function NotFound() {
  return (
    <div className="flex flex-col items-center gap-6 px-6 py-12 text-center">
      <title>Сторінку не знайдено</title>
      <meta name="robots" content="noindex" />
      <NotFoundIllustration />
      <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
        Помилка 404
      </p>
      <h1 className="text-3xl font-extrabold sm:text-5xl">
        Сторінку не знайдено
      </h1>
      <p className="max-w-md text-lg text-gray-500">
        Можливо, адресу введено неправильно або сторінку видалили.
      </p>
      <Link to="/" className={buttonClassName()}>
        На головну
      </Link>
    </div>
  )
}

export default NotFound
