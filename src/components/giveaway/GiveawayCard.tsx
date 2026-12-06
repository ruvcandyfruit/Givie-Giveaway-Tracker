import { Check, Heart, Pencil } from 'lucide-react'
import type { GiveawayEvent } from '../../types/event'
import type { Giveaway } from '../../types/giveaway'
import Badge from '../ui/Badge'
import Card from '../ui/Card'
import { formatEventRange } from '../../utils/date'
import { statusLabels } from '../../utils/giveawayStatus'
import type { DisplayStatus } from '../../utils/giveawayStatus'


interface GiveawayCardProps {
  giveaway: Giveaway
  displayStatus: DisplayStatus
  event: GiveawayEvent | null
  onToggleFavorite: (id: string) => void
  onMarkCollected?: (id: string) => void
  onRestore?: (id: string) => void
  viewMode?: 'list' | 'gallery'
  onEdit?: (id: string) => void
}

function GiveawayCard({
  giveaway,
  displayStatus,
  event,
  onToggleFavorite,
  onMarkCollected,
  onRestore,
  onEdit,   // เพิ่มบรรทัดนี้
  viewMode = 'gallery',
}: GiveawayCardProps) {
  const isCollected = displayStatus === 'collected'
  const isList = viewMode === 'list'

  const showCheckbox = isCollected ? !!onRestore : !!onMarkCollected

  function handleCheckboxChange() {
    if (isCollected) {
      onRestore?.(giveaway.id)
    } else {
      onMarkCollected?.(giveaway.id)
    }
  }

  return (
    <Card
      className={`overflow-hidden ${isList ? '' : 'h-full'}`}
      variant="interactive"
    >
      <div className={isList ? 'flex items-center gap-3 p-3' : 'flex flex-col'}>
        {/* Image */}
        <div
          className={`relative shrink-0 overflow-hidden bg-givie-light-blue ${
            isList ? 'h-20 w-20 rounded-xl' : 'aspect-[4/3] w-full'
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

          <button
            type="button"
            onClick={() => onToggleFavorite(giveaway.id)}
            aria-label={
              giveaway.isFavorite ? 'Remove from favorites' : 'Add to favorites'
            }
            className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-givie-navy shadow-sm transition-colors hover:bg-givie-lavender"
          >
            <Heart
              size={15}
              fill={giveaway.isFavorite ? 'currentColor' : 'none'}
              className={giveaway.isFavorite ? 'text-givie-blue' : ''}
            />
          </button>
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(giveaway.id)}
              aria-label={`Edit ${giveaway.title}`}
              className="absolute left-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-givie-navy shadow-sm transition-colors hover:bg-givie-lavender focus-visible:outline-2 focus-visible:outline-givie-blue"
            >
              <Pencil size={14} />
            </button>
          )}
        </div>

        {/* Content + Checkbox */}
        <div
          className={`flex min-w-0 items-center gap-3 ${
            isList ? 'flex-1' : 'p-4'
          }`}
        >
          <div
            className={`min-w-0 flex-1 ${isList ? 'space-y-1.5' : 'space-y-2.5'}`}
          >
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

            {event && (
              <p className="truncate text-xs text-givie-muted">
                {event.name} · {formatEventRange(event.startDate, event.endDate)}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant={displayStatus}>{statusLabels[displayStatus]}</Badge>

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

          {showCheckbox && (
            <label className="relative flex shrink-0 cursor-pointer flex-col items-center gap-1 p-2 text-xs text-givie-muted">
              <span className="relative flex h-6 w-6 items-center justify-center">
                <input
                  type="checkbox"
                  checked={isCollected}
                  onChange={handleCheckboxChange}
                  aria-label={
                    isCollected
                      ? `Undo collected for ${giveaway.title}`
                      : `Mark ${giveaway.title} as collected`
                  }
                  className="peer h-6 w-6 appearance-none rounded-full border-2 border-givie-blue bg-white checked:bg-givie-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-blue"
                />
                <Check
                  size={14}
                  strokeWidth={3}
                  className="pointer-events-none absolute text-white opacity-0 peer-checked:opacity-100"
                />
              </span>
              <span>Collected</span>
            </label>
          )}
        </div>
      </div>
    </Card>
  )
}

export default GiveawayCard