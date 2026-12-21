import { Trash2 } from 'lucide-react'

interface DeleteButtonProps {
  label: string
  onClick: () => void
}

// Button in a card corner (parent: `group relative`).
// Pointer: appears on hover/focus. Touch (no hover): always visible, with a larger touch target.
function DeleteButton({ label, onClick }: DeleteButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="absolute top-2 right-2 rounded-full p-1.5 text-gray-400 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 focus-visible:opacity-100 pointer-coarse:p-3 pointer-coarse:opacity-100"
    >
      <Trash2 className="h-4 w-4 pointer-coarse:h-5 pointer-coarse:w-5" />
    </button>
  )
}

export default DeleteButton
