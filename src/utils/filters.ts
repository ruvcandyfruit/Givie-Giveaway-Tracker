import type { Giveaway } from '../types/giveaway'
import type { DisplayStatus } from './giveawayStatus'
import { hasTag } from './tags'

/** ค่าพิเศษของตัวกรอง Event = รายการที่ไม่มี Event */
export const NO_EVENT = '__none__'

export interface GiveawayFilters {
  urlQuery: string
  categories: string[]
  people: string[]
  /** '' = ทุก Event, NO_EVENT = ไม่มี Event, นอกนั้นคือ id ของ Event */
  eventId: string
  /** '' = ทุกสถานะ */
  status: DisplayStatus | ''
  favoritesOnly: boolean
}

export const emptyFilters: GiveawayFilters = {
  urlQuery: '',
  categories: [],
  people: [],
  eventId: '',
  status: '',
  favoritesOnly: false,
}

export function countActiveFilters(filters: GiveawayFilters): number {
  return (
    (filters.urlQuery.trim() ? 1 : 0) +
    filters.categories.length +
    filters.people.length +
    (filters.eventId ? 1 : 0) +
    (filters.status ? 1 : 0) +
    (filters.favoritesOnly ? 1 : 0)
  )
}

/**
 * กรองรายการ: ต่างกลุ่มจำกัดผลร่วมกัน,
 * หลายค่าใน Category หรือ People ใช้ AND (ต้องตรงทุกค่า)
 */
export function applyFilters(
  items: Giveaway[],
  filters: GiveawayFilters,
  getStatus: (giveaway: Giveaway) => DisplayStatus,
): Giveaway[] {
  const query = filters.urlQuery.trim().toLowerCase()

  return items.filter((g) => {
    if (query && !g.postUrl.toLowerCase().includes(query)) return false

    if (!filters.categories.every((c) => hasTag(g.categories, c))) return false
    if (!filters.people.every((p) => hasTag(g.peopleTags, p))) return false

    if (filters.eventId === NO_EVENT) {
      if (g.eventId !== null) return false
    } else if (filters.eventId && g.eventId !== filters.eventId) {
      return false
    }

    if (filters.status && getStatus(g) !== filters.status) return false
    if (filters.favoritesOnly && !g.isFavorite) return false

    return true
  })
}