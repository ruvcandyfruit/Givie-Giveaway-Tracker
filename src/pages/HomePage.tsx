import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  CheckCircle2,
  Heart,
  Inbox,
  Package,
  PackageCheck,
} from 'lucide-react'
import GiveawayCard from '../components/giveaway/GiveawayCard'
import ViewToggle from '../components/ui/ViewToggle'
import type { ViewMode } from '../components/ui/ViewToggle'
import { useGiveaways } from '../context/useGiveaways'
import { formatEventRange } from '../utils/date'
import { getTodayBangkok } from '../utils/giveawayStatus'

function HomePage() {
  const {
    giveaways,
    events,
    getEvent,
    getStatus,
    toggleFavorite,
    markCollected,
    startEditing,
  } = useGiveaways()
  const [viewMode, setViewMode] = useState<ViewMode>('list')

  const inboxItems = giveaways.filter((g) => getStatus(g) === 'inbox')
  const toCollectItems = giveaways.filter((g) => getStatus(g) === 'to-collect')
  const collectedItems = giveaways.filter((g) => getStatus(g) === 'collected')
  const favoriteItems = giveaways.filter((g) => g.isFavorite)

  const progress =
    giveaways.length > 0
      ? Math.round((collectedItems.length / giveaways.length) * 100)
      : 0

  // Event ที่กำลังดำเนินอยู่หรือใกล้จะถึงที่สุด
  const today = getTodayBangkok()
  const upcomingEvent = events
    .filter((e) => e.endDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))[0]
  const upcomingCount = upcomingEvent
    ? giveaways.filter((g) => g.eventId === upcomingEvent.id).length
    : 0

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:space-y-6 sm:p-8">
      {/* Welcome */}
      <header>
        <p className="text-xs font-medium text-givie-blue sm:text-sm">
          Your little giveaway tracker
        </p>
        <h1 className="mt-1 text-2xl font-bold text-givie-navy sm:text-3xl">
          Welcome to Givie!
        </h1>
        <p className="mt-1 text-sm text-givie-muted">
          Keep all your favorite giveaways in one place.
        </p>
      </header>

      {/* Summary */}
      <section className="grid grid-cols-3 gap-2 sm:gap-4">
        <Link
          to="/inbox"
          className="rounded-xl bg-givie-lilac p-3 transition-transform hover:-translate-y-1 sm:rounded-2xl sm:p-4"
        >
          <Inbox size={17} className="text-givie-navy sm:size-5" />
          <p className="mt-2 text-xl font-bold text-givie-navy sm:text-2xl">
            {inboxItems.length}
          </p>
          <p className="text-xs font-medium text-givie-navy sm:text-sm">Inbox</p>
        </Link>

        <Link
          to="/to-collect"
          className="rounded-xl bg-givie-mint p-3 transition-transform hover:-translate-y-1 sm:rounded-2xl sm:p-4"
        >
          <Package size={17} className="text-givie-navy sm:size-5" />
          <p className="mt-2 text-xl font-bold text-givie-navy sm:text-2xl">
            {toCollectItems.length}
          </p>
          <p className="text-xs font-medium text-givie-navy sm:text-sm">
            To Collect
          </p>
        </Link>

        <Link
          to="/favorites"
          className="rounded-xl bg-givie-pink p-3 transition-transform hover:-translate-y-1 sm:rounded-2xl sm:p-4"
        >
          <Heart size={17} className="text-givie-navy sm:size-5" />
          <p className="mt-2 text-xl font-bold text-givie-navy sm:text-2xl">
            {favoriteItems.length}
          </p>
          <p className="text-xs font-medium text-givie-navy sm:text-sm">
            Favorites
          </p>
        </Link>
      </section>

      {/* Collection Progress */}
      <section className="rounded-xl bg-givie-butter/80 px-4 py-3 sm:rounded-2xl sm:px-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-givie-navy">
            Collection Progress
          </h2>
          <span className="text-sm font-bold text-givie-blue">{progress}%</span>
        </div>

        <div className="relative mt-3 h-2 rounded-full bg-white">
          <div
            className="h-full rounded-full bg-givie-blue transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2"
            style={{
              left: `clamp(0px, calc(${progress}% - 10px), calc(100% - 20px))`,
            }}
          >
            <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-givie-blue shadow-sm">
              <PackageCheck size={11} className="text-white" />
            </div>
          </div>
        </div>

        <p className="mt-2 text-xs text-givie-blue">
          {collectedItems.length} of {giveaways.length} giveaways collected
        </p>
      </section>

      {/* Upcoming Event */}
      <section className="rounded-xl bg-givie-lavender/70 px-4 py-3 sm:rounded-2xl sm:px-5">
        {upcomingEvent ? (
          <Link to="/events" className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/70">
              <CalendarDays size={19} className="text-givie-navy" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-givie-blue">
                {upcomingEvent.startDate <= today
                  ? 'Happening now'
                  : 'Next Event'}{' '}
                ·{' '}
                {formatEventRange(
                  upcomingEvent.startDate,
                  upcomingEvent.endDate,
                )}
              </p>
              <p className="truncate text-sm font-semibold text-givie-navy">
                {upcomingEvent.name}
              </p>
              <p className="text-xs text-givie-muted">
                {upcomingCount}{' '}
                {upcomingCount === 1 ? 'giveaway' : 'giveaways'} linked
              </p>
            </div>

            <CalendarDays size={16} className="shrink-0 text-givie-blue" />
          </Link>
        ) : (
          <div className="flex items-center gap-3">
            <CalendarDays size={19} className="text-givie-blue" />
            <p className="text-xs text-givie-muted">
              No upcoming events at the moment.
            </p>
          </div>
        )}
      </section>

      {/* To Collect */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-givie-navy sm:text-xl">
              To Collect
            </h2>
            <p className="text-xs text-givie-muted sm:text-sm">
              Don't forget to collect these giveaways!
            </p>
          </div>
          <ViewToggle value={viewMode} onChange={setViewMode} />
        </div>

        {toCollectItems.length > 0 ? (
          <div
            className={
              viewMode === 'list'
                ? 'flex flex-col gap-2'
                : 'grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4'
            }
          >
            {toCollectItems.map((giveaway) => (
              <GiveawayCard
                key={giveaway.id}
                giveaway={giveaway}
                displayStatus={getStatus(giveaway)}
                event={getEvent(giveaway.eventId)}
                viewMode={viewMode}
                onToggleFavorite={toggleFavorite}
                onMarkCollected={markCollected}
                onEdit={startEditing}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-givie-blue/30 bg-white/60 p-6 text-center">
            <CheckCircle2 size={30} className="mx-auto text-givie-teal" />
            <p className="mt-2 text-sm font-medium text-givie-navy">
              All caught up!
            </p>
            <p className="mt-1 text-xs text-givie-muted">
              You don't have any giveaways waiting to be collected.
            </p>
          </div>
        )}

        <div className="mt-3 text-right">
          <Link
            to="/to-collect"
            className="text-xs font-medium text-givie-blue hover:underline"
          >
            View all To Collect →
          </Link>
        </div>
      </section>
    </div>
  )
}

export default HomePage