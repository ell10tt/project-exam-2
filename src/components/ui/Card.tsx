import { Location01Icon, StarIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'

type CardProps = {
  className?: string
  image?: string
  imageAlt?: string
  location?: string
  name: string
  price: number
  rating?: number
}

function Card({
  className = '',
  image,
  imageAlt = '',
  location = 'Location unavailable',
  name,
  price,
  rating = 0,
}: CardProps) {
  return (
    <article
      className={`w-full max-w-[230px] overflow-hidden rounded-lg border border-border-default bg-surface-card ${className}`}
    >
      {image ? (
        <img
          alt={imageAlt}
          className="h-[112px] w-full object-cover"
          src={image}
        />
      ) : (
        <div className="h-[112px] bg-sand" />
      )}

      <div className="flex min-h-[116px] flex-col p-3">
        <h2 className="truncate text-sm leading-5 font-semibold text-text-primary">
          {name}
        </h2>

        <p className="mt-1 flex items-center gap-1 truncate text-xs leading-4 text-text-secondary">
          <HugeiconsIcon
            aria-hidden="true"
            icon={Location01Icon}
            size={14}
            strokeWidth={1.75}
          />
          {location}
        </p>

        <div className="mt-auto flex items-center justify-between text-xs leading-4">
          <span className="font-medium text-text-primary">{price} / night</span>
          <span
            aria-label={`Rated ${rating} out of 5`}
            className="flex items-center gap-1 text-text-secondary"
          >
            <HugeiconsIcon
              aria-hidden="true"
              icon={StarIcon}
              size={14}
              strokeWidth={1.75}
            />
            {rating.toFixed(1)}
          </span>
        </div>
      </div>
    </article>
  )
}

export default Card
export type { CardProps }
