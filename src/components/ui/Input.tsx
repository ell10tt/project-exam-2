import { AlertCircleIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import type { InputHTMLAttributes } from 'react'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  error?: string
  helperText?: string
  label?: string
}

function Input({
  className = '',
  disabled = false,
  error,
  helperText,
  id,
  label,
  name,
  ...props
}: InputProps) {
  const inputId = id || name
  const message = error || helperText
  const messageId = inputId && message ? `${inputId}-message` : undefined

  return (
    <div className="w-full">
      {label ? (
        <label
          className="mb-1 block text-sm leading-5 font-medium text-text-primary"
          htmlFor={inputId}
        >
          {label}
        </label>
      ) : null}

      <div className="relative">
        <input
          aria-describedby={messageId}
          aria-invalid={error ? true : undefined}
          className={`h-[46px] w-full rounded-md border bg-surface-card px-3 text-sm leading-5 text-text-primary outline-none placeholder:text-text-secondary focus:border-action-secondary focus:ring-2 focus:ring-action-secondary/20 disabled:cursor-not-allowed disabled:bg-[#f0f1f0] disabled:text-text-secondary ${error ? 'border-feedback-error pr-10 focus:border-feedback-error focus:ring-feedback-error/20' : 'border-border-default'} ${className}`}
          disabled={disabled}
          id={inputId}
          name={name}
          {...props}
        />
        {error ? (
          <HugeiconsIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-feedback-error"
            icon={AlertCircleIcon}
            size={18}
            strokeWidth={1.75}
          />
        ) : null}
      </div>

      {message ? (
        <p
          className={`mt-1 text-xs leading-4 ${error ? 'text-feedback-error' : 'text-text-secondary'}`}
          id={messageId}
        >
          {message}
        </p>
      ) : null}
    </div>
  )
}

export default Input
export type { InputProps }
