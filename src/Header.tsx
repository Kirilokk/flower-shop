import { Flower2 } from 'lucide-react'
import { Link } from 'react-router'

function Header() {
  return (
    <header className="flex items-center justify-between px-6 py-4">
      <div className="flex items-center gap-2">
        <Flower2 className="w-6 h-6 text-green-600" />
        <p className="text-lg font-semibold">Садово-Огородній Центр</p>
      </div>
      <nav>
        <ul className="flex gap-6 list-none">
          <li>
            <Link to="/products">Товари</Link>
          </li>
          <li>
            <Link to="/providers">Постачальники</Link>
          </li>
          <li>
            <Link to="/clients">Відгуки</Link>
          </li>
        </ul>
      </nav>
    </header>
  )
}

export default Header
