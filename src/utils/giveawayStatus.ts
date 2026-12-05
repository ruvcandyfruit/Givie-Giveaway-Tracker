import type { Giveaway } from '../types/giveaway'

export type DisplayStatus = 'inbox' | 'to-collect' | 'collected' | 'expired'

/** วันนี้ตามเวลาไทย รูปแบบ YYYY-MM-DD (ตาม TECHNICAL_SPEC 9.3) */
export function getTodayBangkok(): string {
  return new Date().toLocaleDateString('en-CA', {
    timeZone: 'Asia/Bangkok',
  })
}

/**
 * สถานะที่แสดงผลจริง ทุกหน้าต้องใช้ฟังก์ชันนี้
 * แทนการอ่าน giveaway.status ตรง ๆ
 */
export function getDisplayStatus(giveaway: Giveaway): DisplayStatus {
  if (giveaway.status === 'inbox') return 'inbox'
  if (giveaway.status === 'collected') return 'collected'

  // status === 'to-collect'
  if (giveaway.eventDate && giveaway.eventDate < getTodayBangkok()) {
    return 'expired'
  }
  return 'to-collect'
}