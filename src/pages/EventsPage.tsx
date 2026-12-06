import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarDays, CalendarPlus, MapPin, Plus } from 'lucide-react'
import EventFormModal from '../components/event/EventFormModal'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { useGiveaways } from '../context/useGiveaways'
import type { GiveawayEvent } from '../types/event'
import { formatEventRange } from '../utils/date'
import { getEventCounts, getEventPhase, phaseLabels } from '../utils/event'
import type { EventPhase } from '../utils/event'

// ใช้สี Badge ที่มีอยู่แล้ว (ข้อความบอกช่วงเวลาไว้ ไม่พึ่งสีอย่างเดียว)
const phaseBadge: Record<EventPhase, 'to-collect' | 'collected' | 'default'> = {
  upcoming: 'to-collect',
  ongoing: 'collected',
  ended: 'default',
}

function EventsPage() {
  const { events, giveaways, getStatus } = useGiveaways()
  const navigate = useNavigate()
  const [isFormOpen, setIsFormOpen] = useState(false)

  // กำลังจะมาถึง/กำลังจัด: ใกล้สุดขึ้นก่อน
  const current = events
    .filter((e) => getEventPhase(e) !== 'ended')
    .sort((a, b) => a.startDate.localeCompare(b.startDate))

  // จบแล้ว: ล่าสุดขึ้นก่อน
  const past = events
    .filter((e) => getEventPhase(e) === 'ended')
    .sort((a, b) => b.endDate.localeCompare(a.endDate))

  function renderEvent(event: GiveawayEvent) {
    const phase = getEventPhase(event)
    const counts = getEventCounts(event.id, giveaways, getStatus)

    return (
      <Link
        key={event.id}
        to={`/events/${event.id}`}
        className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-blue rounded-2xl"
      >
        <Card variant="interactive" className="h-full p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="min-w-0 truncate font-semibold text-givie-navy">
              {event.name}
            </h3>
            <Badge variant={phaseBadge[phase]} className="shrink-0">
              {phaseLabels[phase]}
            </Badge>
          </div>

          <p className="mt-2 flex items-center gap-1.5 text-xs text-givie-muted">
            <CalendarDays size={14} className="shrink-0" />
            {formatEventRange(event.startDate, event.endDate)}
          </p>

          {event.location && (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-givie-muted">
              <MapPin size={14} className="shrink-0" />
              <span className="truncate">{event.location}</span>
            </p>
          )}

          <p className="mt-3 text-xs text-givie-navy">
            <span className="font-semibold">{counts.total}</span>{' '}
            {counts.total === 1 ? 'giveaway' : 'giveaways'}
            {counts.total > 0 && (
              <span className="text-givie-muted">
                {' '}
                · {counts.collected} collected · {counts.toCollect} to collect ·{' '}
                {counts.expired} expired
              </span>
            )}
          </p>
        </Card>
      </Link>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:space-y-6 sm:p-8">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-givie-navy sm:text-3xl">
            Events
          </h1>
          <p className="mt-1 text-sm text-givie-muted">
            Keep your giveaways together by event.
          </p>
        </div>

        <Button onClick={() => setIsFormOpen(true)} className="shrink-0">
          <Plus size={18} />
          New Event
        </Button>
      </header>

      {events.length === 0 ? (
        <div className="rounded-xl border border-dashed border-givie-blue/30 bg-white/60 p-8 text-center">
          <CalendarPlus size={32} className="mx-auto text-givie-blue" />
          <p className="mt-3 text-sm font-semibold text-givie-navy">
            No events yet
          </p>
          <p className="mt-1 text-xs text-givie-muted">
            Create your first event, then link giveaways to it.
          </p>
        </div>
      ) : (
        <>
          <section>
            <h2 className="mb-3 text-lg font-bold text-givie-navy sm:text-xl">
              Upcoming &amp; happening now
            </h2>

            {current.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {current.map(renderEvent)}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-givie-blue/30 bg-white/60 p-6 text-center">
                <p className="text-sm text-givie-muted">
                  No upcoming events right now.
                </p>
              </div>
            )}
          </section>

          {past.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-bold text-givie-navy sm:text-xl">
                Past events
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {past.map(renderEvent)}
              </div>
            </section>
          )}
        </>
      )}

      {isFormOpen && (
        <EventFormModal
          onClose={() => setIsFormOpen(false)}
          onSaved={(created) => {
            setIsFormOpen(false)
            navigate(`/events/${created.id}`)
          }}
        />
      )}
    </div>
  )
}

export default EventsPage