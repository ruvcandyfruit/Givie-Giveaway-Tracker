import type { GiveawayEvent } from '../types/event'
import type { Giveaway } from '../types/giveaway'

export type DisplayStatus = 'inbox' | 'to-collect' | 'collected' | 'expired'

/** วันนี้ตามเวลาไทย รูปแบบ YYYY-MM-DD (ตาม TECHNICAL_SPEC 9.3) */
export function getTodayBangkok(): string {
  return new Date().toLocaleDateString('en-CA', {
    timeZone: 'Asia/Bangkok',
  })
}

/**
 * สถานะที่แสดงผลจริง ทุกหน้าต้องใช้ผ่าน getStatus() ใน Context
 * Expired = Event ผ่านวันสิ้นสุดแล้ว (ตาม TECHNICAL_SPEC 9.3)
 */
export function getDisplayStatus(
  giveaway: Giveaway,
  event: GiveawayEvent | null,
): DisplayStatus {
  if (giveaway.status === 'inbox') return 'inbox'
  if (giveaway.status === 'collected') return 'collected'

  // status === 'to-collect'
  if (event && event.endDate < getTodayBangkok()) {
    return 'expired'
  }
  return 'to-collect'
}

export const statusLabels: Record<DisplayStatus, string> = {
  inbox: 'Inbox',
  'to-collect': 'To Collect',
  collected: 'Collected',
  expired: 'Expired',
}