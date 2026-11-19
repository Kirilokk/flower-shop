import { useCallback } from 'react'
import { authFetch } from '../api'
import useAuth from './useAuth'


export default function useAuthFetch() {
  const { token, logout } = useAuth()

  return useCallback(
    (url: string, options?: RequestInit) => {
      if (!token) throw new Error('not_authenticated')
      return authFetch(url, token, logout, options)
    },
    [token, logout],
  )
}
