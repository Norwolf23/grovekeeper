'use client'

import { useEffect, useRef } from 'react'
import { useTimerStore } from '@/store/timerStore'
import { useSettingsStore } from '@/store/settingsStore'
import { playBell, playNotification } from '@/lib/audio'

/**
 * Watches all active timers and fires two kinds of alert:
 *
 *  1. Interval bell — when a timer crosses a multiple of the configured interval,
 *     ring the bell. We compare floor(elapsed / intervalMs) against a per-timer
 *     ref of the last-beeped count so re-renders never re-trigger.
 *  2. "Let me know" — a one-shot, distinct chime at a timer's chosen `notifyAtMs`
 *     mark. Tracked per-timer so it fires exactly once.
 *
 * The 1s tick runs whenever there's anything to watch — the interval bell is
 * gated on settings, but the one-shot notification fires independently.
 */
export function useIntervalBeep(): void {
  const activeTimers = useTimerStore((s) => s.activeTimers)
  const getElapsedMs = useTimerStore((s) => s.getElapsedMs)
  const settings = useSettingsStore((s) => s.settings)

  const lastBeepedCount = useRef<Record<string, number>>({})
  const notified = useRef<Record<string, boolean>>({})

  useEffect(() => {
    const beepMinutes =
      settings.intervalMinutes === -1 && settings.customIntervalMinutes
        ? settings.customIntervalMinutes
        : settings.intervalMinutes
    const beepEnabled = settings.intervalBeepEnabled && !!beepMinutes && beepMinutes > 0
    const intervalMs = beepEnabled ? beepMinutes * 60_000 : 0

    const anyNotify = activeTimers.some((t) => t.notifyAtMs && t.notifyAtMs > 0)
    if (!beepEnabled && !anyNotify) return

    const id = window.setInterval(() => {
      const now = new Date()
      for (const timer of activeTimers) {
        if (timer.isPaused) continue
        const elapsed = getElapsedMs(timer, now)

        // 1. Repeating interval bell.
        if (beepEnabled) {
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

        // 2. One-shot "let me know" mark.
        if (timer.notifyAtMs && timer.notifyAtMs > 0 && !notified.current[timer.id] && elapsed >= timer.notifyAtMs) {
          notified.current[timer.id] = true
          playNotification()
        }
      }
      // Drop refs for timers that no longer exist.
      for (const key of Object.keys(lastBeepedCount.current)) {
        if (!activeTimers.some((t) => t.id === key)) delete lastBeepedCount.current[key]
      }
      for (const key of Object.keys(notified.current)) {
        if (!activeTimers.some((t) => t.id === key)) delete notified.current[key]
      }
    }, 1000)

    return () => window.clearInterval(id)
  }, [activeTimers, getElapsedMs, settings.intervalBeepEnabled, settings.intervalMinutes, settings.customIntervalMinutes])
}
