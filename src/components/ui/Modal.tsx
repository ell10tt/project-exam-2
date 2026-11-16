import { Cancel01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

type ModalProps = {
  children: ReactNode
  isOpen: boolean
  onClose: () => void
  title: string
}

function Modal({ children, isOpen, onClose, title }: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return

    const activeElement = document.activeElement as HTMLElement

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    modalRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
      activeElement?.focus()
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  function closeOnBackdrop(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) onClose()
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4"
      onMouseDown={closeOnBackdrop}
    >
      <div
        aria-labelledby="modal-title"
        aria-modal="true"
        className="w-full max-w-[480px] rounded-lg bg-surface-card p-4 shadow-xl sm:p-6"
        ref={modalRef}
        role="dialog"
        tabIndex={-1}
      >
        <div className="flex items-start justify-between gap-4">
          <h2
            className="font-display text-heading-h4 text-text-primary"
            id="modal-title"
          >
            {title}
          </h2>
          <button
            aria-label="Close modal"
            className="rounded-sm p-1 text-text-secondary transition-colors hover:bg-sand hover:text-text-primary"
            onClick={onClose}
            type="button"
          >
            <HugeiconsIcon
              aria-hidden="true"
              icon={Cancel01Icon}
              size={20}
              strokeWidth={1.75}
            />
          </button>
        </div>

        <div className="mt-4">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

export default Modal
export type { ModalProps }
