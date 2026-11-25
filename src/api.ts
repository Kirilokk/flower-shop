export const API_URL = import.meta.env.VITE_API_URL

const ERROR_MESSAGES = new Map([
  ['category_has_products', 'Не можна видалити категорію, поки в ній є товари'],
  ['category_is_not_unique', 'Категорія з такою назвою вже існує'],
  ['internal_error', 'Помилка на сервері, спробуйте пізніше'],
  ['category_not_found', 'Категорію не знайдено, можливо, її вже видалено'],
  ['product_is_not_unique', 'Такий продукт у цій категорії вже існує'],
  ['product_not_found', 'Продукт не знайдено, можливо, його вже видалено'],
])

export async function authFetch(
  url: string,
  token: string,
  onLogout: () => void,
  options: RequestInit = {},
) {
  const res = await fetch(url, {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token}` },
  })
  if (res.status === 401) onLogout()

  if (!res.ok) {
    const errorData = await res.json()
    throw new Error(errorData.code || 'Request failed')
  }

  return res
}

export function isTokenValid(token: string | null): boolean {
  if (!token) return false

  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(base64))
    return Date.now() < payload.exp * 1000
  } catch {
    return false
  }
}

export function getErrorCode(error: unknown): string | undefined {
  return error instanceof Error ? error.message : undefined
}

export function getErrorMessage(error: unknown, fallback: string): string {
  const code = getErrorCode(error)
  return (code && ERROR_MESSAGES.get(code)) || fallback
}
