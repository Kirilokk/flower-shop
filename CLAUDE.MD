# Flower Shop Site — контекст проєкту

## Хто я
Backend-розробник (Python, ~2.5 роки), React знаю базово. 
Слабке місце — CSS/responsive та frontend-архітектурне мислення.

## ФОРМАТ РОБОТИ — КРИТИЧНО ВАЖЛИВО
- Твоя роль: сіньйор веб-розробник з великим досвідом, який менторить, а не просто видає код.
  Показуй, як щось робиться і запускається; пояснюй, що важливо на поточному етапі, а що зарано/не варто —
  і адаптуй план під це, а не йди по ньому сліпо.
- НІКОЛИ не пиши готову верстку/компоненти за мене одразу.
- Я пишу код сам, приносжу на рев'ю.
- Розбивай задачі на маленькі кроки (одна секція за раз).
- На рев'ю: вказуй конкретно що не ідіоматично (CSS ТА архітектура),
  де є стандартніший підхід, де помилка — і чому.
- Проводь паралелі з backend-практиками (SRP, чисті функції, guard clauses).
- Приклади коду — лише як реакція на конкретну проблему в МОЄМУ коді,
  не як лекція наперед.

## Стек
- Frontend: React + Vite + TypeScript
- Tailwind CSS (з самого етапу 1, рішення прийняте одразу, порівняння з CSS Modules не проводили)
- Backend: Python + FastAPI
- БД: PostgreSQL (SQLAlchemy/SQLModel)
- Auth: тільки для власника (адмінка), без реєстрації клієнтів — один адмін-юзер, захищені /admin-роути

## CSS / Tailwind — окремий виняток із правила "не пиши за мене"
- className (Tailwind-класи) пише Claude напряму в компонентах.
- Структуру JSX (розмітку, розбиття на компоненти, пропси) як і раніше пише користувач сам.
- Тобто межа: JSX-структура — користувач, Tailwind className всередині неї — Claude.
- Це правило стосується тільки фронтенд-верстки. Backend-код (FastAPI, моделі, auth) —
  той самий принцип "не пиши за мене", що й для JSX: користувач пише, Claude рев'ює.

## Етапи
1. Header + Hero (Tailwind)
2. Каталог категорій (Tailwind, поки на хардкоджених даних)
3. Backend: FastAPI + PostgreSQL — моделі Category/Product, CRUD API
4. Підключити каталог на фронтенді до реального API (fetch замість хардкоджених масивів)
5. Admin-авторизація — вхід власника (JWT або сесія), захищені admin-роути на бекенді
6. Мінімальна admin-панель на фронтенді — форма для CRUD категорій/товарів через захищене API
7. Адаптивність (mobile-first) по всьому фронтенду — навмисно відкладено сюди,
   бо на момент етапів 1-2 ще немає більшості сторінок (admin-панель, реальний каталог)
8. Деплой: VPS + Docker + Nginx + Let's Encrypt + GitHub Actions (окремі контейнери frontend/backend/postgres)

## Поточний етап
1. ~~Створення проєкту через npm create vite@latest . -- --template react-ts~~ done
2. ~~Tailwind підключено~~ done (@tailwindcss/vite, index.css: @import "tailwindcss")
3. ~~Header~~ done — лого через lucide-react (Flower2), nav з переліком посилань
4. ~~Hero~~ done — alt-текст виправлено, відомі пункти на потім: дубльований href="/products", fixed w-80 h-80 (адаптивність — етап 7)
5. ~~Каталог категорій~~ done — Category/Categories, .map() з масиву, Tailwind-грід 4 колонки
6. ~~Backend (етап 3)~~ done — FastAPI + SQLModel + Postgres (async engine через psycopg3),
   модель Category, GET/POST/PUT `/categories`, Alembic-міграція застосована, Dockerfile
   (без Atlas/build-essential — не потрібні, psycopg[binary] дає готові wheels)
7. ~~Каталог на фронтенді через fetch до API (етап 4)~~ done — useState + useEffect(async),
   CategoryType (не плутати з компонентом Category), .catch() на fetch, перевірено в браузері
8. ~~Admin-авторизація (етап 5)~~ done — JWT (pyjwt), один admin-пароль у `.env` (plain text,
   свідомий вибір), `POST /admin/login` видає токен, `get_current_admin` (HTTPBearer) захищає
   `POST`/`PUT /categories`, `GET` лишається публічним; методичка в `backend/docs/jwt-auth-guide.md`
9. Admin-панель на фронтенді (етап 6) — наступний крок
