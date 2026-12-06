import type { GiveawayEvent } from '../types/event'
import type { Giveaway } from '../types/giveaway'
import { getDisplayStatus, getTodayBangkok } from './giveawayStatus'
import type { DisplayStatus } from './giveawayStatus'

export type EventPhase = 'upcoming' | 'ongoing' | 'ended'

export const phaseLabels: Record<EventPhase, string> = {
  upcoming: 'Upcoming',
  ongoing: 'Happening now',
  ended: 'Ended',
}

/** Event อยู่ช่วงไหน เทียบกับวันนี้ตามเวลาไทย */
export function getEventPhase(event: GiveawayEvent): EventPhase {
  const today = getTodayBangkok()
  if (event.endDate < today) return 'ended'
  if (event.startDate > today) return 'upcoming'
  return 'ongoing'
}

export interface EventCounts {
  total: number
  collected: number
  toCollect: number
  expired: number
}

/** นับ Giveaway ของ Event หนึ่ง จากสถานะที่คำนวณแล้ว (UX_DESIGN หัวข้อ 9) */
export function getEventCounts(
  eventId: string,
  giveaways: Giveaway[],
  getStatus: (giveaway: Giveaway) => DisplayStatus,
): EventCounts {
  const items = giveaways.filter((g) => g.eventId === eventId)

  return {
    total: items.length,
    collected: items.filter((g) => getStatus(g) === 'collected').length,
    toCollect: items.filter((g) => getStatus(g) === 'to-collect').length,
    expired: items.filter((g) => getStatus(g) === 'expired').length,
  }
}

export interface StatusChange {
  giveaway: Giveaway
  from: DisplayStatus
  to: DisplayStatus
}

/**
 * รายการที่สถานะจะเปลี่ยน ถ้าเปลี่ยนวันสิ้นสุดของ Event เป็น newEndDate
 * (วันเริ่มไม่มีผลต่อสถานะ จึงไม่ต้องส่งมา)
 * Collected ไม่เคยถูกย้ายไป Expired จึงไม่อยู่ในผลลัพธ์
 */
export function getDateChangeImpact(
  event: GiveawayEvent,
  newEndDate: string,
  giveaways: Giveaway[],
): StatusChange[] {
  const updated: GiveawayEvent = { ...event, endDate: newEndDate }

  return giveaways
    .filter((g) => g.eventId === event.id)
    .map((g) => ({
      giveaway: g,
      from: getDisplayStatus(g, event),
      to: getDisplayStatus(g, updated),
    }))
    .filter((change) => change.from !== change.to)
}