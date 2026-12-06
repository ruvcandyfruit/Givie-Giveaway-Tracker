export interface FetchedPostInfo {
  imageUrl: string | null
}

/**
 * ดึงข้อมูลล่าสุดจากโพสต์ต้นทาง
 * ตอนนี้ยังไม่ได้ทำ จึงคืน null (= ดึงไม่ได้) เสมอ
 * Phase 2 จะมาเขียนของจริงที่นี่ที่เดียว
 */
export async function fetchLatestPostInfo(
  url: string,
): Promise<FetchedPostInfo | null> {
  console.info('fetchLatestPostInfo is not implemented yet for', url)
  return null
}