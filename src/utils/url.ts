export type UrlCheck =
  | { ok: true; url: string }
  | { ok: false; error: string }

/** ตรวจและ normalize URL ที่ผู้ใช้วาง */
export function checkPostUrl(input: string): UrlCheck {
  const raw = input.trim()

  if (!raw) {
    return { ok: false, error: 'Please paste a post link first.' }
  }

  // เผื่อวางมาแบบไม่มี https://
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`

  let parsed: URL
  try {
    parsed = new URL(withProtocol)
  } catch {
    return { ok: false, error: "This doesn't look like a valid link." }
  }

  // ต้องมีจุดในชื่อโดเมน กันกรณีพิมพ์มั่ว เช่น "abc"
  if (!parsed.hostname.includes('.')) {
    return { ok: false, error: "This doesn't look like a valid link." }
  }

  // ตัด #hash และ tracking param ออก เพื่อให้เช็กซ้ำแม่นขึ้นในก้อนถัดไป
  parsed.hash = ''
  ;['s', 't', 'ref_src', 'utm_source', 'utm_medium', 'utm_campaign'].forEach(
    (key) => parsed.searchParams.delete(key),
  )

  // รวมโดเมนที่เป็นที่เดียวกัน: twitter.com / www.x.com / mobile.twitter.com → x.com
  const host = parsed.hostname.replace(/^(www|mobile)\./, '')
  parsed.hostname = host === 'twitter.com' ? 'x.com' : host

  // ตัด / ท้าย path (ยกเว้นหน้าแรก)
  if (parsed.pathname.length > 1 && parsed.pathname.endsWith('/')) {
    parsed.pathname = parsed.pathname.slice(0, -1)
  }
  
  return { ok: true, url: parsed.toString() }
}

/** สร้างชื่ออัตโนมัติ เช่น "x.com post 1001" */
export function makeTitleFromUrl(url: string): string {
  try {
    const { hostname, pathname } = new URL(url)
    const host = hostname.replace(/^www\./, '')
    const lastSegment = pathname.split('/').filter(Boolean).pop()
    return lastSegment ? `${host} post ${lastSegment}` : `${host} post`
  } catch {
    return 'New giveaway'
  }
}