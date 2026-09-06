import { Flower2 } from 'lucide-react'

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
            <a href="/products">Товари</a>
          </li>
          <li>
            <a href="/providers">Постачальники</a>
          </li>
          <li>
            <a href="/clients">Відгуки</a>
          </li>
        </ul>
      </nav>
    </header>
  )
}

export default Header
