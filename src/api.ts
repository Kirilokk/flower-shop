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

  if (!res.ok) throw new Error(`HTTP ${res.status}`)

  return res
}
