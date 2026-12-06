/** Event หนึ่งรายการ (TECHNICAL_SPEC 5.1.2) */
export interface GiveawayEvent {
  id: string
  name: string
  location: string | null
  /** วันเริ่ม รูปแบบ YYYY-MM-DD */
  startDate: string
  /** วันสิ้นสุด รูปแบบ YYYY-MM-DD */
  endDate: string
}