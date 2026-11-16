type LoaderSize = 'sm' | 'md' | 'lg'

type LoaderProps = {
  className?: string
  label?: string
  size?: LoaderSize
}

const sizeClasses: Record<LoaderSize, string> = {
  sm: 'size-4 border-2',
  md: 'size-6 border-2',
  lg: 'size-8 border-[3px]',
}

function Loader({ className = '', label = 'Loading', size = 'md' }: LoaderProps) {
  return (
    <span
      aria-label={label}
      className={`inline-block animate-spin rounded-full border-current border-t-transparent ${sizeClasses[size]} ${className}`}
      role="status"
    >
      <span className="sr-only">{label}</span>
    </span>
  )
}

export default Loader
