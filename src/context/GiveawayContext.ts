import { createContext } from 'react'
import type { GiveawayEvent } from '../types/event'
import type { Giveaway } from '../types/giveaway'
import type { DisplayStatus } from '../utils/giveawayStatus'

/** ฟิลด์ที่แก้ผ่าน updateGiveaway ได้ (ไม่รวม status โดยตั้งใจ) */
export type GiveawayPatch = Partial<
  Omit<
    Giveaway,
    'id' | 'createdAt' | 'updatedAt' | 'status' | 'statusBeforeCollected'
  >
>

export interface AddGiveawayOptions {
  title?: string
  eventId?: string | null
  categories?: string[]
  peopleTags?: string[]
}

/** ข้อมูลที่ใช้สร้าง/แก้ Event */
export interface EventInput {
  name: string
  location: string
  startDate: string
  endDate: string
}

/**
 * วิธีจัดการ Giveaway ตอนลบ Event (FEATURE_SPEC 4.5)
 * - delete-giveaways: ลบ Giveaway ทั้งหมดของ Event
 * - keep-as-collected: เก็บไว้ ถอด Event ออก และเปลี่ยนเป็น Collected
 */
export type DeleteEventMode = 'delete-giveaways' | 'keep-as-collected'

/** ข้อมูลจากฟอร์ม Edit Giveaway */
export interface GiveawayEditInput {
  postUrl: string
  title: string
  description: string
  categories: string[]
  peopleTags: string[]
  eventId: string | null
}

export interface GiveawayContextValue {
  giveaways: Giveaway[]
  events: GiveawayEvent[]
  /** หา Event จาก id (ไม่พบ = null) */
  getEvent: (id: string | null) => GiveawayEvent | null
  /** สถานะที่แสดงผลจริง (คำนวณ Expired แล้ว) */
  getStatus: (giveaway: Giveaway) => DisplayStatus
  addEvent: (input: EventInput) => GiveawayEvent
  updateEvent: (id: string, input: EventInput) => GiveawayEvent | null
  deleteEvent: (id: string, mode: DeleteEventMode) => void
  addGiveaway: (postUrl: string, options?: AddGiveawayOptions) => Giveaway
  updateGiveaway: (id: string, patch: GiveawayPatch) => void
  editGiveaway: (id: string, input: GiveawayEditInput) => void
  startEditing: (id: string) => void
  deleteGiveaway: (id: string) => void
  startDeleting: (id: string) => void
  toggleFavorite: (id: string) => void
  markCollected: (id: string) => void
  restoreFromCollected: (id: string) => void
}

export const GiveawayContext = createContext<GiveawayContextValue | null>(null)