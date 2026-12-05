
/**
 * สถานะหลักของ Giveaway
 * Expired จะคำนวณจากวันที่ Event แทนการเก็บเป็น status
 */
export type GiveawayStatus = 'inbox' | 'to-collect' | 'collected'

/**
 * ข้อมูล Giveaway หนึ่งรายการ
 */
export interface Giveaway {
  id: string

  // ข้อมูลต้นทางจากโพสต์
  postUrl: string
  title: string
  description: string

  // หมวดหมู่และบุคคลที่เกี่ยวข้อง
  categories: string[]
  peopleTags: string[]

  // ข้อมูล Event (หนึ่ง Giveaway มีได้หนึ่ง Event)
  eventDate: string | null

  // รูปภาพประกอบ
  imageUrl: string | null

  // สถานะและรายการโปรด
  status: GiveawayStatus
  /** เก็บสถานะก่อนกด Collected ไว้ใช้ตอน Undo */
  statusBeforeCollected?: Exclude<GiveawayStatus, 'collected'>
  isFavorite: boolean

  // วันที่สร้างและแก้ไขรายการ
  createdAt: string
  updatedAt: string
}
