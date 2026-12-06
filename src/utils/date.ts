export function formatEventDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

/** แสดงช่วงวันที่ เช่น "8 Dec 2026 – 10 Dec 2026" (ถ้าวันเดียวแสดงวันเดียว) */
export function formatEventRange(start: string, end: string): string {
  return start === end
    ? formatEventDate(start)
    : `${formatEventDate(start)} – ${formatEventDate(end)}`
}