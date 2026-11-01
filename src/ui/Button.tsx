import type { ComponentProps } from 'react'
import { buttonClassName, type ButtonSize } from './buttonStyles'

type ButtonProps = ComponentProps<'button'> & { size?: ButtonSize }

function Button({ size, className = '', ...props }: ButtonProps) {
  return (
    <button className={`${buttonClassName(size)} ${className}`} {...props} />
  )
}

export default Button
