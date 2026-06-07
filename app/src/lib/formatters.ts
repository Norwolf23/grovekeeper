// Time formatting utilities.

function parts(ms: number): { h: number; m: number; s: number } {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  return { h, m, s }
}

/** "2h 34m 12s" for stopwatches, "0:34:12" style for countdowns. */
export function formatDuration(ms: number): string {
  const { h, m, s } = parts(ms)
  const pieces: string[] = []
  if (h > 0) pieces.push(`${h}h`)
  if (h > 0 || m > 0) pieces.push(`${m}m`)
  pieces.push(`${s}s`)
  return pieces.join(' ')
}

/** Zero-padded clock for live timer digits, e.g. "02:34:12". */
export function formatClock(ms: number): string {
  const { h, m, s } = parts(ms)
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${pad(h)}:${pad(m)}:${pad(s)}`
}

/** "2h 34m" — for summaries. */
export function formatShortDuration(ms: number): string {
  const { h, m } = parts(ms)
  if (h > 0 && m > 0) return `${h}h ${m}m`
  if (h > 0) return `${h}h`
  if (m > 0) return `${m}m`
  const { s } = parts(ms)
  return `${s}s`
}

/** "2.5h" — for charts. */
export function formatHours(ms: number): string {
  const hours = msToHours(ms)
  return `${Number.isInteger(hours) ? hours : hours.toFixed(1)}h`
}

/** Decimal hours. */
export function msToHours(ms: number): number {
  return Math.round((ms / 3_600_000) * 100) / 100
}

/** "5 minutes ago", "2 hours ago", "yesterday" — compact relative time. */
export function relativeTime(iso: string | undefined): string {
  if (!iso) return 'never'
  const then = new Date(iso).getTime()
  const diff = Date.now() - then
  if (diff < 60_000) return 'just now'
  const mins = Math.floor(diff / 60_000)
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days} days ago`
  const months = Math.floor(days / 30)
  return `${months} month${months === 1 ? '' : 's'} ago`
}
