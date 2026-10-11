import { createContext } from 'react'

export type ToastType = 'success' | 'error'

export interface Toast {
  id: string
  type: ToastType
  text: string
}

export interface ToastContextValue {
  showToast: (type: ToastType, text: string) => void
}

export const ToastContext = createContext<ToastContextValue | undefined>(
  undefined,
)
