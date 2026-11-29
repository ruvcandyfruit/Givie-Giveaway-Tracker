import { useState } from 'react'
import {
  Grid2X2,
  List,
  Inbox
} from 'lucide-react'
import GiveawayCard from '../components/giveaway/GiveawayCard'
import { mockGiveaways } from '../data/mockGiveaways'
import type { Giveaway } from '../types/giveaway'

type ViewMode = 'list' | 'gallery'

function InboxPage() {
  const [giveaways, setGiveaways] = useState<Giveaway[]>(mockGiveaways)
  const [viewMode, setViewMode] = useState<ViewMode>('list')

  const inboxItems = giveaways.filter(
    (giveaway) => giveaway.status === 'inbox',
  )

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

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:space-y-6 sm:p-8">
        {/* Page Header */}
        <header>
        <h1 className="text-2xl font-bold text-givie-navy sm:text-3xl">
            Inbox
        </h1>

        <p className="mt-1 text-sm text-givie-muted">
            Your newly saved giveaways, all in one place.
        </p>
        </header>

        {/* Inbox Summary */}
        <section className="rounded-xl bg-givie-lavender/70 px-4 py-3 sm:rounded-2xl sm:px-5">
        <p className="text-sm text-givie-navy">
            <span className="font-bold">{inboxItems.length}</span>{' '}
            {inboxItems.length === 1 ? 'giveaway' : 'giveaways'} waiting
            to be organized
        </p>
        </section>

      {/* List / Gallery Controls */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-givie-navy sm:text-xl">
            All Inbox Items
          </h2>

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

        {/* Giveaway List */}
        {inboxItems.length > 0 ? (
          <div
            className={
              viewMode === 'list'
                ? 'flex flex-col gap-2'
                : 'grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4'
            }
          >
            {inboxItems.map((giveaway) => (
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
          <div className="rounded-xl border border-dashed border-givie-blue/30 bg-white/60 p-8 text-center">
            <Inbox
              size={32}
              className="mx-auto text-givie-blue"
            />

            <p className="mt-3 text-sm font-semibold text-givie-navy">
              Your Inbox is empty!
            </p>

            <p className="mt-1 text-xs text-givie-muted">
              New giveaways you save will appear here.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}

export default InboxPage
