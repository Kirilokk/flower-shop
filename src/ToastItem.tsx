import { useEffect } from 'react'
import type { Toast, ToastType } from './ToastContext'

const typeClasses: Record<ToastType, string> = {
  success: 'border-green-600 bg-white text-gray-800',
  error: 'border-red-600 bg-red-50 text-red-700',
}

interface ToastItemProps {
  toast: Toast
  dismiss: (id: string) => void
}

function ToastItem({ toast, dismiss }: ToastItemProps) {
  useEffect(() => {
    const timer = setTimeout(() => dismiss(toast.id), 3000)
    return () => clearTimeout(timer)
  }, [toast.id, dismiss])

  return (
    <section
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-4 rounded-lg border-2 px-4 py-3 text-base shadow-lg sm:px-6 sm:py-5 sm:text-lg ${typeClasses[toast.type]}`}
    >
      <p>{toast.text}</p>
      <button
        onClick={() => dismiss(toast.id)}
        aria-label="Закрити"
        className="cursor-pointer text-3xl leading-none text-gray-400 hover:text-gray-700"
      >
        ×
      </button>
    </section>
  )
}

export default ToastItem
