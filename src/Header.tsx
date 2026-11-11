import { useState } from 'react'
import { Flower2, Menu, X } from 'lucide-react'
import { Link } from 'react-router'

function Header() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="relative flex items-center justify-between gap-4 px-6 py-4">
      <div className="flex min-w-0 items-center gap-2">
        <Flower2 className="h-6 w-6 shrink-0 text-green-600" />
        <p className="truncate text-lg font-semibold">Садово-Огородній Центр</p>
      </div>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? 'Закрити меню' : 'Відкрити меню'}
        aria-expanded={isOpen}
        aria-controls="main-nav"
        className="-mr-2.5 rounded-md p-2.5 text-gray-700 hover:bg-gray-100 md:hidden"
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>
      <nav
        id="main-nav"
        className={`${isOpen ? 'block' : 'hidden'} absolute inset-x-0 top-full z-10 border-b border-gray-200 bg-white px-6 pb-2 md:static md:block md:border-0 md:p-0`}
      >
        <ul className="flex list-none flex-col md:flex-row md:gap-6">
          <li>
            <Link
              to="/products"
              onClick={() => setIsOpen(false)}
              className="block py-3 md:py-0"
            >
              Товари
            </Link>
          </li>
          <li>
            <Link
              to="/providers"
              onClick={() => setIsOpen(false)}
              className="block py-3 md:py-0"
            >
              Постачальники
            </Link>
          </li>
          <li>
            <Link
              to="/clients"
              onClick={() => setIsOpen(false)}
              className="block py-3 md:py-0"
            >
              Відгуки
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  )
}

export default Header
