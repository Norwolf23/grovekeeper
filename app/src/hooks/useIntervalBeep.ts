'use client'

import { useEffect, useRef } from 'react'
import { useTimerStore } from '@/store/timerStore'
import { useSettingsStore } from '@/store/settingsStore'
import { playBell } from '@/lib/audio'

/**
 * Watches all active timers. When a timer crosses a multiple of the configured
 * interval, ring the bell once. We compare floor(elapsed / intervalMs) against
 * a per-timer ref of the last-beeped count so re-renders never re-trigger.
 */
export function useIntervalBeep(): void {
  const activeTimers = useTimerStore((s) => s.activeTimers)
  const getElapsedMs = useTimerStore((s) => s.getElapsedMs)
  const settings = useSettingsStore((s) => s.settings)

  const lastBeepedCount = useRef<Record<string, number>>({})

  useEffect(() => {
    if (!settings.intervalBeepEnabled) return

    const minutes =
      settings.intervalMinutes === -1 && settings.customIntervalMinutes
        ? settings.customIntervalMinutes
        : settings.intervalMinutes
    if (!minutes || minutes <= 0) return

    const intervalMs = minutes * 60_000

    const id = window.setInterval(() => {
      const now = new Date()
      for (const timer of activeTimers) {
        if (timer.isPaused) continue
        const elapsed = getElapsedMs(timer, now)
        const count = Math.floor(elapsed / intervalMs)
        const last = lastBeepedCount.current[timer.id] ?? 0
        if (count > last && count > 0) {
          lastBeepedCount.current[timer.id] = count
          playBell()
        } else if (count < last) {
          // timer was reset/restarted under the same id space — resync
          lastBeepedCount.current[timer.id] = count
        }
      }
      // Drop refs for timers that no longer exist.
      for (const key of Object.keys(lastBeepedCount.current)) {
        if (!activeTimers.some((t) => t.id === key)) delete lastBeepedCount.current[key]
      }
    }, 1000)

    return () => window.clearInterval(id)
  }, [activeTimers, getElapsedMs, settings.intervalBeepEnabled, settings.intervalMinutes, settings.customIntervalMinutes])
}
