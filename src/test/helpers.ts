export function jsonResponse(
  status: number,
  body: object = {},
  headers: HeadersInit = {},
) {
  return new Response(JSON.stringify(body), { status, headers })
}

// Unsigned JWT-shaped string: the frontend only reads `exp` from the payload
export function makeToken(expiresInSeconds = 3600) {
  const payload = {
    sub: 'admin',
    exp: Math.floor(Date.now() / 1000) + expiresInSeconds,
  }
  return `header.${btoa(JSON.stringify(payload))}.signature`
}
