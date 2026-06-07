// localStorage helpers shared across stores.

/** Generate a stable unique id (browser-safe). */
export function makeId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`
}

/** Keys used by the persisted Zustand stores. */
export const STORAGE_KEYS = {
  projects: 'grovekeeper-projects',
  sessions: 'grovekeeper-sessions',
  timers: 'grovekeeper-active-timers',
  presets: 'grovekeeper-presets',
  settings: 'grovekeeper-settings',
} as const

/** Wipe every Grovekeeper key from localStorage. */
export function clearAllData(): void {
  if (typeof window === 'undefined') return
  Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.removeItem(key))
}

/** Trigger a client-side JSON file download. */
export function downloadJson(data: unknown, filename: string): void {
  if (typeof window === 'undefined') return
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
