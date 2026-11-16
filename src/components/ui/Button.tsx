import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import Loader from './Loader'

type ButtonVariant = 'primary' | 'secondary' | 'outline'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
  icon?: IconSvgElement
  iconPosition?: 'left' | 'right'
  loading?: boolean
  variant?: ButtonVariant
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'border-transparent bg-action-primary text-white hover:bg-[#1c3d36] active:bg-[#17332d]',
  secondary:
    'border-transparent bg-[#e8f0ea] text-text-primary hover:bg-[#d9e7dd] active:bg-[#c9ddcf]',
  outline:
    'border-action-primary bg-surface-card text-action-primary hover:bg-[#edf4ef] active:bg-[#dbe9df]',
}

function Button({
  children,
  className = '',
  disabled = false,
  icon,
  iconPosition = 'left',
  loading = false,
  type = 'button',
  variant = 'primary',
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading

  return (
    <button
      aria-busy={loading || undefined}
      className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border px-4 py-[11px] text-[13px] leading-5 font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-secondary disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-transparent disabled:bg-[#d8dad9] disabled:text-text-secondary ${variantClasses[variant]} ${className}`}
      disabled={isDisabled}
      type={type}
      {...props}
    >
      {loading ? <Loader label="Loading" size="sm" /> : null}
      {!loading && icon && iconPosition === 'left' ? (
        <HugeiconsIcon icon={icon} size={18} strokeWidth={1.75} />
      ) : null}
      {children}
      {!loading && icon && iconPosition === 'right' ? (
        <HugeiconsIcon icon={icon} size={18} strokeWidth={1.75} />
      ) : null}
    </button>
  )
}

export default Button
export type { ButtonProps, ButtonVariant }
