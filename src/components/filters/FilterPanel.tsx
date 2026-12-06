import { useState } from 'react'
import { Check, SlidersHorizontal } from 'lucide-react'
import { useGiveaways } from '../../context/useGiveaways'
import type { GiveawayEvent } from '../../types/event'
import type { Giveaway } from '../../types/giveaway'
import { NO_EVENT, countActiveFilters, emptyFilters } from '../../utils/filters'
import type { GiveawayFilters } from '../../utils/filters'
import { statusLabels } from '../../utils/giveawayStatus'
import type { DisplayStatus } from '../../utils/giveawayStatus'
import { countTags, hasTag, tagKey } from '../../utils/tags'
import type { TagCount } from '../../utils/tags'

interface FilterPanelProps {
  /** รายการทั้งหมดของหน้านี้ (ก่อนกรอง) ใช้สร้างตัวเลือกและนับจำนวน */
  items: Giveaway[]
  filters: GiveawayFilters
  onChange: (filters: GiveawayFilters) => void
  allowStatus?: boolean
  resultCount: number
}

const allStatuses: DisplayStatus[] = [
  'inbox',
  'to-collect',
  'collected',
  'expired',
]

const fieldClass =
  'mt-2 w-full rounded-xl border border-givie-light-blue bg-white px-3 py-2.5 text-sm text-givie-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-blue'

/** ให้ Tag ที่เลือกอยู่ แสดงเสมอ แม้ไม่มีรายการเหลือ (จะได้กดเอาออกได้) */
function withSelected(options: TagCount[], selected: string[]): TagCount[] {
  const extra = selected
    .filter((s) => !options.some((o) => tagKey(o.name) === tagKey(s)))
    .map((name) => ({ name, count: 0 }))

  return [...options, ...extra]
}

function toggleTag(list: string[], name: string): string[] {
  return hasTag(list, name)
    ? list.filter((t) => tagKey(t) !== tagKey(name))
    : [...list, name]
}

function FilterPanel({
  items,
  filters,
  onChange,
  allowStatus = false,
  resultCount,
}: FilterPanelProps) {
  const { getEvent } = useGiveaways()
  const [open, setOpen] = useState(false)

  const active = countActiveFilters(filters)

  const categoryOptions = withSelected(
    countTags(items, (g) => g.categories),
    filters.categories,
  )
  const peopleOptions = withSelected(
    countTags(items, (g) => g.peopleTags),
    filters.people,
  )

  const eventOptions = Array.from(
    new Set(items.map((g) => g.eventId).filter((id): id is string => id !== null)),
  )
    .map((id) => getEvent(id))
    .filter((e): e is GiveawayEvent => e !== null)

  const hasNoEventItems = items.some((g) => g.eventId === null)

  function set(patch: Partial<GiveawayFilters>) {
    onChange({ ...filters, ...patch })
  }

  return (
    <div className="mb-4 rounded-2xl bg-white/70 p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="filter-panel"
          className="inline-flex items-center gap-2 rounded-xl bg-givie-light-blue px-3 py-2 text-sm font-medium text-givie-navy transition-colors hover:bg-givie-lavender focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-blue"
        >
          <SlidersHorizontal size={16} />
          Filters
          {active > 0 && (
            <span className="rounded-full bg-givie-blue px-2 py-0.5 text-xs text-white">
              {active}
            </span>
          )}
        </button>

        {active > 0 && (
          <>
            <button
              type="button"
              onClick={() => onChange(emptyFilters)}
              className="rounded-lg px-2 py-1.5 text-sm font-medium text-givie-blue hover:underline focus-visible:outline-2 focus-visible:outline-givie-blue"
            >
              Clear all
            </button>
            <p role="status" className="text-xs text-givie-muted">
              Showing {resultCount} of {items.length}
            </p>
          </>
        )}
      </div>

      {open && (
        <div id="filter-panel" className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="filter-url"
              className="text-sm font-medium text-givie-navy"
            >
              Link contains
            </label>
            <input
              id="filter-url"
              type="search"
              inputMode="url"
              autoComplete="off"
              placeholder="e.g. x.com/artist"
              value={filters.urlQuery}
              onChange={(e) => set({ urlQuery: e.target.value })}
              className={fieldClass}
            />
          </div>

          <TagFilterGroup
            legend="Categories"
            hint="must match all selected"
            emptyText="No categories yet. Add some from a giveaway’s Edit screen."
            options={categoryOptions}
            selected={filters.categories}
            onToggle={(name) =>
              set({ categories: toggleTag(filters.categories, name) })
            }
          />

          <TagFilterGroup
            legend="People"
            hint="must match all selected"
            emptyText="No people yet. Add some from a giveaway’s Edit screen."
            options={peopleOptions}
            selected={filters.people}
            onToggle={(name) => set({ people: toggleTag(filters.people, name) })}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="filter-event"
                className="text-sm font-medium text-givie-navy"
              >
                Event
              </label>
              <select
                id="filter-event"
                value={filters.eventId}
                onChange={(e) => set({ eventId: e.target.value })}
                className={fieldClass}
              >
                <option value="">Any event</option>
                {(hasNoEventItems || filters.eventId === NO_EVENT) && (
                  <option value={NO_EVENT}>No event</option>
                )}
                {eventOptions.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.name}
                  </option>
                ))}
              </select>
            </div>

            {allowStatus && (
              <div>
                <label
                  htmlFor="filter-status"
                  className="text-sm font-medium text-givie-navy"
                >
                  Status
                </label>
                <select
                  id="filter-status"
                  value={filters.status}
                  onChange={(e) =>
                    set({ status: e.target.value as DisplayStatus | '' })
                  }
                  className={fieldClass}
                >
                  <option value="">Any status</option>
                  {allStatuses.map((status) => (
                    <option key={status} value={status}>
                      {statusLabels[status]}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-3 text-sm text-givie-navy">
            <input
              type="checkbox"
              checked={filters.favoritesOnly}
              onChange={(e) => set({ favoritesOnly: e.target.checked })}
              className="h-5 w-5 accent-givie-blue"
            />
            Favorites only
          </label>
        </div>
      )}
    </div>
  )
}

interface TagFilterGroupProps {
  legend: string
  hint: string
  emptyText: string
  options: TagCount[]
  selected: string[]
  onToggle: (name: string) => void
}

function TagFilterGroup({
  legend,
  hint,
  emptyText,
  options,
  selected,
  onToggle,
}: TagFilterGroupProps) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-givie-navy">
        {legend} <span className="font-normal text-givie-muted">({hint})</span>
      </legend>

      {options.length === 0 ? (
        <p className="mt-2 text-xs text-givie-muted">{emptyText}</p>
      ) : (
        <div className="mt-2 flex flex-wrap gap-2">
          {options.map((option) => {
            const isOn = hasTag(selected, option.name)

            return (
              <button
                key={option.name}
                type="button"
                onClick={() => onToggle(option.name)}
                aria-pressed={isOn}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-blue ${
                  isOn
                    ? 'border-givie-blue bg-givie-blue text-white'
                    : 'border-givie-light-blue bg-white text-givie-navy hover:bg-givie-light-blue/60'
                }`}
              >
                {isOn && <Check size={14} strokeWidth={3} />}
                {option.name}
                <span className={isOn ? 'text-white/80' : 'text-givie-muted'}>
                  {option.count}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </fieldset>
  )
}

export default FilterPanel