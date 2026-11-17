import { StarIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'

type CardProps = {
  className?: string
  image?: string
  imageAlt?: string
  location?: string
  maxGuests?: number
  name: string
  price: number
  rating?: number
}

function Card({
  className = '',
  image,
  imageAlt = '',
  location = 'Location unavailable',
  maxGuests,
  name,
  price,
  rating = 0,
}: CardProps) {
  return (
    <article
      className={`group flex h-full w-full flex-col overflow-hidden rounded-xl border border-border-default bg-surface-card transition duration-200 hover:-translate-y-1 hover:shadow-lg ${className}`}
    >
      {image ? (
        <img
          alt={imageAlt}
          className="h-52 w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          src={image}
        />
      ) : (
        <div className="h-52 w-full bg-sage" />
      )}

      <p className="bg-action-primary px-3 py-2 text-xs font-medium tracking-wide text-white uppercase">
        {location}
      </p>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="line-clamp-2 min-h-14 text-heading-h4 font-semibold text-text-primary">
          {name}
        </h2>

        <p className="mt-3 flex items-center gap-2 text-sm text-text-secondary">
          <HugeiconsIcon aria-hidden="true" icon={StarIcon} size={16} strokeWidth={1.75} />
          {rating.toFixed(1)}
          {maxGuests ? <span aria-hidden="true">·</span> : null}
          {maxGuests ? `${maxGuests} guests` : null}
        </p>

        <div className="mt-7 flex items-center justify-between gap-3">
          <span className="font-semibold text-action-primary">${price} / night</span>
          <span className="rounded-md border border-action-primary px-4 py-2 text-sm font-semibold text-action-primary">
            View
          </span>
        </div>
      </div>
    </article>
  )
}

export default Card
export type { CardProps }
