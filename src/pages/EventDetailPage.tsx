import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  PackageOpen,
  Pencil,
  Trash2,
} from 'lucide-react'
import DeleteEventModal from '../components/event/DeleteEventModal'
import EventFormModal from '../components/event/EventFormModal'
import GiveawayCard from '../components/giveaway/GiveawayCard'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import ViewToggle from '../components/ui/ViewToggle'
import type { ViewMode } from '../components/ui/ViewToggle'
import { useGiveaways } from '../context/useGiveaways'
import { formatEventRange } from '../utils/date'
import { getEventCounts, getEventPhase, phaseLabels } from '../utils/event'

function EventDetailPage() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const {
    giveaways,
    getEvent,
    getStatus,
    toggleFavorite,
    markCollected,
    restoreFromCollected,
    startEditing,
  } = useGiveaways()
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  const event = getEvent(eventId ?? null)

  // ไม่พบ Event (ลิงก์เก่า หรือพิมพ์ URL มั่ว)
  if (!event) {
    return (
      <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-8">
        <BackLink />
        <div className="rounded-xl border border-dashed border-givie-blue/30 bg-white/60 p-8 text-center">
          <p className="text-sm font-semibold text-givie-navy">
            We couldn’t find this event
          </p>
          <p className="mt-1 text-xs text-givie-muted">
            It may have been removed. Head back to see all your events.
          </p>
        </div>
      </div>
    )
  }

  const phase = getEventPhase(event)
  const counts = getEventCounts(event.id, giveaways, getStatus)
  const items = giveaways.filter((g) => g.eventId === event.id)

  const stats = [
    { label: 'Total', value: counts.total, color: 'bg-givie-lilac' },
    { label: 'Collected', value: counts.collected, color: 'bg-givie-mint' },
    { label: 'To Collect', value: counts.toCollect, color: 'bg-givie-butter' },
    { label: 'Expired', value: counts.expired, color: 'bg-givie-pink' },
  ]

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:space-y-6 sm:p-8">
      <BackLink />

      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-givie-navy sm:text-3xl">
              {event.name}
            </h1>
            <Badge variant={phase === 'ended' ? 'default' : 'collected'}>
              {phaseLabels[phase]}
            </Badge>
          </div>

          <p className="mt-2 flex items-center gap-1.5 text-sm text-givie-muted">
            <CalendarDays size={16} className="shrink-0" />
            {formatEventRange(event.startDate, event.endDate)}
          </p>

          {event.location && (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-givie-muted">
              <MapPin size={16} className="shrink-0" />
              {event.location}
            </p>
          )}
        </div>

        <div className="flex shrink-0 gap-2">
          <Button variant="secondary" onClick={() => setIsEditOpen(true)}>
            <Pencil size={16} />
            Edit
          </Button>
          <Button variant="ghost" onClick={() => setIsDeleteOpen(true)}>
            <Trash2 size={16} />
            Delete
          </Button>
        </div>
      </header>

      {/* Summary */}
      <section
        aria-label="Event summary"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-4"
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`rounded-xl p-3 sm:rounded-2xl sm:p-4 ${stat.color}`}
          >
            <p className="text-xl font-bold text-givie-navy sm:text-2xl">
              {stat.value}
            </p>
            <p className="text-xs font-medium text-givie-navy sm:text-sm">
              {stat.label}
            </p>
          </div>
        ))}
      </section>

      {/* Giveaways */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-givie-navy sm:text-xl">
            Giveaways in this event
          </h2>
          <ViewToggle value={viewMode} onChange={setViewMode} />
        </div>

        {items.length > 0 ? (
          <div
            className={
              viewMode === 'list'
                ? 'flex flex-col gap-2'
                : 'grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4'
            }
          >
            {items.map((giveaway) => (
              <GiveawayCard
                key={giveaway.id}
                giveaway={giveaway}
                displayStatus={getStatus(giveaway)}
                event={event}
                viewMode={viewMode}
                onToggleFavorite={toggleFavorite}
                onMarkCollected={markCollected}
                onRestore={restoreFromCollected}
                onEdit={startEditing}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-givie-blue/30 bg-white/60 p-8 text-center">
            <PackageOpen size={32} className="mx-auto text-givie-blue" />
            <p className="mt-3 text-sm font-semibold text-givie-navy">
              No giveaways here yet
            </p>
            <p className="mt-1 text-xs text-givie-muted">
              Use Quick Add and pick this event to link a giveaway.
            </p>
          </div>
        )}
      </section>

      {isEditOpen && (
        <EventFormModal
          event={event}
          onClose={() => setIsEditOpen(false)}
          onSaved={() => setIsEditOpen(false)}
        />
      )}

      {isDeleteOpen && (
        <DeleteEventModal
          event={event}
          onClose={() => setIsDeleteOpen(false)}
          onDeleted={() => {
            setIsDeleteOpen(false)
            navigate('/events')
          }}
        />
      )}
    </div>
  )
}

function BackLink() {
  return (
    <Link
      to="/events"
      className="inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-givie-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-blue"
    >
      <ArrowLeft size={16} />
      All events
    </Link>
  )
}

export default EventDetailPage