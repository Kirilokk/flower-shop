const base =
  'cursor-pointer rounded-md bg-green-700 font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50'

const sizes = {
  md: 'px-6 py-3',
  sm: 'px-6 py-2',
}

export type ButtonSize = keyof typeof sizes

// Separate from the component: these classes are also needed for <Link>/<a> styled as a button
export function buttonClassName(size: ButtonSize = 'md') {
  return `${base} ${sizes[size]}`
}
