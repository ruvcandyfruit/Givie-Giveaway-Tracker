
import { Heart } from 'lucide-react'
import type { Giveaway, GiveawayStatus } from '../../types/giveaway'
import Badge from '../ui/Badge'
import Card from '../ui/Card'

interface GiveawayCardProps {
  giveaway: Giveaway
  onToggleFavorite: (id: string) => void
  onMarkCollected?: (id: string) => void
  viewMode?: 'list' | 'gallery'
}

const statusLabels: Record<GiveawayStatus, string> = {
  inbox: 'Inbox',
  'to-collect': 'To Collect',
  collected: 'Collected',
}

function isGiveawayExpired(giveaway: Giveaway): boolean {
  if (giveaway.status === 'collected' || !giveaway.eventDate) {
    return false
  }

  const today = new Date()
  const todayDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  )

  const eventDate = new Date(`${giveaway.eventDate}T00:00:00`)

  return eventDate < todayDate
}

function formatEventDate(date: string): string {
  const eventDate = new Date(`${date}T00:00:00`)

  return eventDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function GiveawayCard({
  giveaway,
  onToggleFavorite,
  onMarkCollected,
  viewMode = 'gallery',
}: GiveawayCardProps) {
  const isExpired = isGiveawayExpired(giveaway)
  const statusVariant = isExpired ? 'expired' : giveaway.status
  const statusLabel = isExpired
    ? 'Expired'
    : statusLabels[giveaway.status]

  const isList = viewMode === 'list'

  return (
    <Card
      className={`overflow-hidden ${isList ? '' : 'h-full'}`}
      variant="interactive"
    >
      <div className={isList ? 'flex items-center gap-3 p-3' : 'flex flex-col'}>
        {/* Image */}
        <div
          className={`relative shrink-0 overflow-hidden bg-givie-light-blue ${
            isList
              ? 'h-20 w-20 rounded-xl'
              : 'aspect-[4/3] w-full'
          }`}
        >
          {giveaway.imageUrl ? (
            <img
              src={giveaway.imageUrl}
              alt={giveaway.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <span className="text-xs font-medium text-givie-blue">
                No Image
              </span>
            </div>
          )}

          {/* Favorite Button */}
          <button
            type="button"
            onClick={() => onToggleFavorite(giveaway.id)}
            aria-label={
              giveaway.isFavorite
                ? 'Remove from favorites'
                : 'Add to favorites'
            }
            className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-givie-navy shadow-sm transition-colors hover:bg-givie-lavender"
          >
            <Heart
              size={15}
              fill={giveaway.isFavorite ? 'currentColor' : 'none'}
              className={giveaway.isFavorite ? 'text-givie-blue' : ''}
            />
          </button>
        </div>

        {/* Content and Collected Checkbox */}
        <div
          className={`flex min-w-0 items-center gap-3 ${
            isList ? 'flex-1' : 'p-4'
          }`}
        >
          <div
            className={`min-w-0 flex-1 ${
              isList ? 'space-y-1.5' : 'space-y-2.5'
            }`}
          >
            {/* Title and Description */}
            <div>
              <h3 className="truncate font-semibold text-givie-navy">
                {giveaway.title}
              </h3>

              {giveaway.description && (
                <p
                  className={`text-sm text-givie-muted ${
                    isList ? 'line-clamp-1' : 'mt-1 line-clamp-2'
                  }`}
                >
                  {giveaway.description}
                </p>
              )}
            </div>

            {/* Date */}
            {giveaway.eventDate && (
              <p className="text-xs text-givie-muted">
                Date: {formatEventDate(giveaway.eventDate)}
              </p>
            )}

            {/* All Tags: Status → People → Categories */}
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant={statusVariant}>
                {statusLabel}
              </Badge>

              {giveaway.peopleTags.map((person) => (
                <span
                  key={person}
                  className="rounded-lg bg-givie-light-blue px-2 py-1 text-xs text-givie-navy"
                >
                  {person}
                </span>
              ))}

              {giveaway.categories.map((category) => (
                <Badge key={category} variant="category">
                  {category}
                </Badge>
              ))}
            </div>
          </div>


          {/* Mark as Collected */}
          {(giveaway.status === 'inbox' ||
            giveaway.status === 'to-collect') &&
            onMarkCollected && (
              <label className="flex shrink-0 cursor-pointer flex-col items-center justify-center gap-1 text-xs text-givie-muted">
                <input
                  type="checkbox"
                  checked={false}
                  onChange={() => onMarkCollected(giveaway.id)}
                  aria-label={`Mark ${giveaway.title} as collected`}
                  className="h-5 w-5 appearance-none rounded-full border-2 border-givie-blue bg-white checked:border-givie-blue checked:bg-givie-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-blue"
                />
                <span>Collected</span>
              </label>
            )}

        </div>
      </div>
    </Card>
  )
}

export default GiveawayCard
