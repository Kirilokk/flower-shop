import type { ComponentProps } from 'react'
import { inputClassName } from './inputStyles'

function Input({ className = '', ...props }: ComponentProps<'input'>) {
  return <input className={`${inputClassName} ${className}`} {...props} />
}

export default Input
