
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  CheckCircle2,
  Grid2X2,
  Heart,
  Inbox,
  List,
  Package,
  PackageCheck,
} from 'lucide-react'
import GiveawayCard from '../components/giveaway/GiveawayCard'
import { mockGiveaways } from '../data/mockGiveaways'
import type { Giveaway } from '../types/giveaway'

type ViewMode = 'list' | 'gallery'

function HomePage() {
  const [giveaways, setGiveaways] = useState<Giveaway[]>(mockGiveaways)
  const [viewMode, setViewMode] = useState<ViewMode>('list')

  function handleToggleFavorite(id: string) {
    setGiveaways((currentGiveaways) =>
      currentGiveaways.map((giveaway) =>
        giveaway.id === id
          ? { ...giveaway, isFavorite: !giveaway.isFavorite }
          : giveaway,
      ),
    )
  }

  function handleMarkCollected(id: string) {
    setGiveaways((currentGiveaways) =>
      currentGiveaways.map((giveaway) =>
        giveaway.id === id
          ? {
              ...giveaway,
              status: 'collected',
              updatedAt: new Date().toISOString(),
            }
          : giveaway,
      ),
    )
  }

  const inboxItems = giveaways.filter(
    (giveaway) => giveaway.status === 'inbox',
  )

  const toCollectItems = giveaways.filter(
    (giveaway) => giveaway.status === 'to-collect',
  )

  const collectedItems = giveaways.filter(
    (giveaway) => giveaway.status === 'collected',
  )

  const favoriteItems = giveaways.filter(
    (giveaway) => giveaway.isFavorite,
  )

  const progress =
    giveaways.length > 0
      ? Math.round((collectedItems.length / giveaways.length) * 100)
      : 0

  const upcomingEvent = giveaways
    .filter(
      (giveaway) =>
        giveaway.status !== 'collected' &&
        giveaway.eventDate !== null &&
        new Date(`${giveaway.eventDate}T00:00:00`) >=
          new Date(
            new Date().getFullYear(),
            new Date().getMonth(),
            new Date().getDate(),
          ),
    )
    .sort((a, b) => a.eventDate!.localeCompare(b.eventDate!))[0]

  function formatEventDate(date: string) {
    return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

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
          className="rounded-xl bg-givie-lavender p-3 transition-transform hover:-translate-y-1 sm:rounded-2xl sm:p-4"
        >
          <div className="flex items-center justify-between">
            <Inbox size={17} className="text-givie-navy sm:size-5" />
          </div>

          <p className="mt-2 text-xl font-bold text-givie-navy sm:text-2xl">
            {inboxItems.length}
          </p>

          <p className="text-xs font-medium text-givie-navy sm:text-sm">
            Inbox
          </p>
        </Link>

        <Link
          to="/to-collect"
          className="rounded-xl bg-givie-teal p-3 transition-transform hover:-translate-y-1 sm:rounded-2xl sm:p-4"
        >
          <div className="flex items-center justify-between">
            <Package size={17} className="text-givie-navy sm:size-5" />
          </div>

          <p className="mt-2 text-xl font-bold text-givie-navy sm:text-2xl">
            {toCollectItems.length}
          </p>

          <p className="text-xs font-medium text-givie-navy sm:text-sm">
            To Collect
          </p>
        </Link>

        <Link
          to="/favorites"
          className="rounded-xl bg-givie-light-blue p-3 transition-transform hover:-translate-y-1 sm:rounded-2xl sm:p-4"
        >
          <div className="flex items-center justify-between">
            <Heart size={17} className="text-givie-navy sm:size-5" />
          </div>

          <p className="mt-2 text-xl font-bold text-givie-navy sm:text-2xl">
            {favoriteItems.length}
          </p>

          <p className="text-xs font-medium text-givie-navy sm:text-sm">
            Favorites
          </p>
        </Link>
      </section>

      {/* Collection Progress */}
      <section className="rounded-xl bg-givie-light-blue/70 px-4 py-3 sm:rounded-2xl sm:px-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-givie-navy">
            Collection Progress
          </h2>

          <span className="text-sm font-bold text-givie-blue">
            {progress}%
          </span>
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
          <Link
            to="/events"
            className="flex items-center gap-3"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/70">
              <CalendarDays size={19} className="text-givie-navy" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-givie-blue">
                Next Event · {formatEventDate(upcomingEvent.eventDate!)}
              </p>

              <p className="truncate text-sm font-semibold text-givie-navy">
                {upcomingEvent.title}
              </p>

              <p className="text-xs text-givie-muted">
                {upcomingEvent.status === 'to-collect'
                  ? '1 giveaway waiting to be collected'
                  : 'This giveaway is in your Inbox'}
              </p>
            </div>

            <CalendarDays
              size={16}
              className="shrink-0 text-givie-blue"
            />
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

          <div className="flex shrink-0 items-center gap-1 rounded-lg bg-givie-light-blue/70 p-1">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="Switch to list view"
              aria-pressed={viewMode === 'list'}
              className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-givie-blue shadow-sm'
                  : 'text-givie-muted hover:bg-white/50'
              }`}
            >
              <List size={18} />
            </button>

            <button
              type="button"
              onClick={() => setViewMode('gallery')}
              aria-label="Switch to gallery view"
              aria-pressed={viewMode === 'gallery'}
              className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                viewMode === 'gallery'
                  ? 'bg-white text-givie-blue shadow-sm'
                  : 'text-givie-muted hover:bg-white/50'
              }`}
            >
              <Grid2X2 size={18} />
            </button>
          </div>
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
                onToggleFavorite={handleToggleFavorite}
                onMarkCollected={handleMarkCollected}
                viewMode={viewMode}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-givie-blue/30 bg-white/60 p-6 text-center">
            <CheckCircle2
              size={30}
              className="mx-auto text-givie-teal"
            />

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
