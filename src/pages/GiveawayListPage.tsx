import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import GiveawayCard from '../components/giveaway/GiveawayCard'
import ViewToggle from '../components/ui/ViewToggle'
import type { ViewMode } from '../components/ui/ViewToggle'
import { useGiveaways } from '../context/useGiveaways'
import type { GiveawayEvent } from '../types/event'
import type { Giveaway } from '../types/giveaway'
import type { DisplayStatus } from '../utils/giveawayStatus'
import { useLocation } from 'react-router-dom'
import FilterPanel from '../components/filters/FilterPanel'
import Button from '../components/ui/Button'
import { applyFilters, emptyFilters } from '../utils/filters'
import type { GiveawayFilters } from '../utils/filters'

interface GiveawayListPageProps {
  title: string
  description: string
  sectionTitle: string
  /** เงื่อนไขว่ารายการไหนอยู่ในหน้านี้ */
  filter: (giveaway: Giveaway, status: DisplayStatus) => boolean
  /** (ไม่บังคับ) เรียงลำดับ */
  sort?: (
    a: Giveaway,
    b: Giveaway,
    getEvent: (id: string | null) => GiveawayEvent | null,
  ) => number
  /** (ไม่บังคับ) ข้อความสรุปจำนวน */
  summary?: (count: number) => string
  emptyIcon: LucideIcon
  emptyTitle: string
  emptyText: string
  /** แสดงตัวกรอง Status (ใช้กับหน้าที่รวมหลายสถานะ เช่น Favorites) */
  allowStatusFilter?: boolean
}

function GiveawayListPage({
  title,
  description,
  sectionTitle,
  filter,
  sort,
  summary,
  emptyIcon: EmptyIcon,
  emptyTitle,
  emptyText,
  allowStatusFilter,
}: GiveawayListPageProps) {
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

  // ตัวกรองแยกตามหน้า: เปลี่ยนหน้าแล้วเริ่มใหม่ (รีเซ็ตโดยไม่ต้องใช้ useEffect)
  const { pathname, search } = useLocation()
  const locationKey = pathname + search
  const [filterState, setFilterState] = useState<{
    key: string
    filters: GiveawayFilters
  }>({ key: locationKey, filters: emptyFilters })
  const filters =
    filterState.key === locationKey ? filterState.filters : emptyFilters

  function setFilters(next: GiveawayFilters) {
    setFilterState({ key: locationKey, filters: next })
  }

  const filtered = giveaways.filter((g) => filter(g, getStatus(g)))
  const baseItems = sort
    ? [...filtered].sort((a, b) => sort(a, b, getEvent))
    : filtered
  const items = applyFilters(baseItems, filters, getStatus)

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:space-y-6 sm:p-8">
      <header>
        <h1 className="text-2xl font-bold text-givie-navy sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 text-sm text-givie-muted">{description}</p>
      </header>

      {summary && (
        <section className="rounded-xl bg-givie-lavender/70 px-4 py-3 sm:rounded-2xl sm:px-5">
          <p className="text-sm text-givie-navy">{summary(baseItems.length)}</p>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-givie-navy sm:text-xl">
            {sectionTitle}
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
                event={getEvent(giveaway.eventId)}
                viewMode={viewMode}
                onToggleFavorite={toggleFavorite}
                onMarkCollected={markCollected}
                onRestore={restoreFromCollected}
                onEdit={startEditing}
              />
            ))}
          </div>
        ) : baseItems.length > 0 ? (
          <div className="rounded-xl border border-dashed border-givie-blue/30 bg-white/60 p-8 text-center">
            <p className="text-sm font-semibold text-givie-navy">
              No giveaways match these filters
            </p>
            <p className="mt-1 text-xs text-givie-muted">
              Try removing a filter, or clear them all.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setFilters(emptyFilters)}
              className="mt-4"
            >
              Clear all filters
            </Button>
          </div>
          ) : (
          <div className="rounded-xl border border-dashed border-givie-blue/30 bg-white/60 p-8 text-center">
            <EmptyIcon size={32} className="mx-auto text-givie-blue" />
            <p className="mt-3 text-sm font-semibold text-givie-navy">
              {emptyTitle}
            </p>
            <p className="mt-1 text-xs text-givie-muted">{emptyText}</p>
          </div>
        )}
      </section>
        <FilterPanel
          items={baseItems}
          filters={filters}
          onChange={setFilters}
          allowStatus={allowStatusFilter}
          resultCount={items.length}
        />
    </div>
  )
}

export default GiveawayListPage