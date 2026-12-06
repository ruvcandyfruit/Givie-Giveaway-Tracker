import type { Giveaway } from '../types/giveaway'

/** Category เริ่มต้น (FEATURE_SPEC 5.1) */
export const DEFAULT_CATEGORIES = [
  'Photocard',
  'Sticker',
  'Poster',
  'Keyring / Charm',
  'Pin / Badge',
  'Album',
  'Doll / Plush',
  'Fanmade',
  'Merchandise',
  'Ticket',
  'Signed Item',
  'Gift / Set',
  'Other',
]

export interface TagCount {
  name: string
  count: number
}

/** คีย์เทียบชื่อ Tag (ไม่สนตัวพิมพ์ใหญ่เล็กและช่องว่างหัวท้าย) */
export function tagKey(tag: string): string {
  return tag.trim().toLowerCase()
}

export function hasTag(list: string[], tag: string): boolean {
  return list.some((t) => tagKey(t) === tagKey(tag))
}

/** นับ Tag จากรายการ Giveaway เรียงมากไปน้อย แล้วตามตัวอักษร */
export function countTags(
  giveaways: Giveaway[],
  pick: (giveaway: Giveaway) => string[],
): TagCount[] {
  const map = new Map<string, TagCount>()

  for (const giveaway of giveaways) {
    // นับครั้งเดียวต่อรายการ แม้ใน array ซ้ำกัน
    const seen = new Set<string>()

    for (const name of pick(giveaway)) {
      const key = tagKey(name)
      if (!key || seen.has(key)) continue
      seen.add(key)

      const entry = map.get(key)
      if (entry) entry.count += 1
      else map.set(key, { name: name.trim(), count: 1 })
    }
  }

  return [...map.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  )
}

/** ตัดชื่อซ้ำ (ไม่สนตัวพิมพ์ใหญ่เล็ก) โดยคงลำดับและตัวสะกดของตัวแรก */
export function mergeTagNames(names: string[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []

  for (const name of names) {
    const key = tagKey(name)
    if (!key || seen.has(key)) continue
    seen.add(key)
    result.push(name.trim())
  }

  return result
}

/** เพิ่ม Tag เข้า list โดยใช้ตัวสะกดที่มีอยู่แล้วใน known และไม่เพิ่มซ้ำ */
export function addTags(
  current: string[],
  raws: string[],
  known: string[],
): string[] {
  let next = current

  for (const raw of raws) {
    const name = raw.trim()
    if (!name) continue

    const canonical = known.find((k) => tagKey(k) === tagKey(name)) ?? name
    if (!hasTag(next, canonical)) next = [...next, canonical]
  }

  return next
}