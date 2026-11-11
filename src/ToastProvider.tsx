import { useCallback, useState, type ReactNode } from 'react'
import { ToastContext, type Toast, type ToastType } from './ToastContext'
import ToastItem from './ToastItem'

function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  function showToast(type: ToastType, text: string) {
    const toast: Toast = { id: crypto.randomUUID(), type, text }
    setToasts((prev) => [...prev, toast])
  }

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <div className="fixed inset-x-4 bottom-4 z-50 flex flex-col gap-4 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-md">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} dismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export default ToastProvider
