const base =
  'cursor-pointer rounded-md bg-green-700 font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50'

const sizes = {
  md: 'px-6 py-3',
  sm: 'px-6 py-2',
}

export type ButtonSize = keyof typeof sizes

// Окремо від компонента: ці класи потрібні й для <Link>/<a>, оформлених як кнопка
export function buttonClassName(size: ButtonSize = 'md') {
  return `${base} ${sizes[size]}`
}
