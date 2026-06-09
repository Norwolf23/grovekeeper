import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ActiveTimer } from '@/types'
import { makeId, STORAGE_KEYS } from '@/lib/storage'

interface StopResult {
  projectId: string
  startTime: string
  endTime: string
  duration: number
  presetId?: string
}

interface TimerState {
  activeTimers: ActiveTimer[]
  startStopwatch: (projectId: string, presetId?: string, notifyAtMs?: number) => string
  startCountdown: (projectId: string, targetMs: number, presetId?: string, notifyAtMs?: number) => string
  pauseTimer: (id: string) => void
  resumeTimer: (id: string) => void
  stopTimer: (id: string) => StopResult | null
  getElapsedMs: (timer: ActiveTimer, now: Date) => number
}

/**
 * Elapsed time = wall-clock since start − total paused time.
 * `accumulatedMs` holds completed pause durations; an in-progress pause is
 * folded in live via `pausedAt`. This keeps timers accurate across reloads
 * because nothing trusts a stored "elapsed" value — it is always recomputed.
 */
function elapsed(timer: ActiveTimer, now: Date): number {
  const sinceStart = now.getTime() - new Date(timer.startTime).getTime()
  let pausedTotal = timer.accumulatedMs
  if (timer.isPaused && timer.pausedAt) {
    pausedTotal += now.getTime() - new Date(timer.pausedAt).getTime()
  }
  return Math.max(0, sinceStart - pausedTotal)
}

export const useTimerStore = create<TimerState>()(
  persist(
    (set, get) => ({
      activeTimers: [],

      startStopwatch: (projectId, presetId, notifyAtMs) => {
        const id = makeId()
        const timer: ActiveTimer = {
          id,
          projectId,
          type: 'stopwatch',
          startTime: new Date().toISOString(),
          isPaused: false,
          accumulatedMs: 0,
          presetId,
          notifyAtMs,
        }
        set((s) => ({ activeTimers: [...s.activeTimers, timer] }))
        return id
      },

      startCountdown: (projectId, targetMs, presetId, notifyAtMs) => {
        const id = makeId()
        const timer: ActiveTimer = {
          id,
          projectId,
          type: 'countdown',
          startTime: new Date().toISOString(),
          targetDuration: targetMs,
          isPaused: false,
          accumulatedMs: 0,
          presetId,
          notifyAtMs,
        }
        set((s) => ({ activeTimers: [...s.activeTimers, timer] }))
        return id
      },

      pauseTimer: (id) => {
        set((s) => ({
          activeTimers: s.activeTimers.map((t) =>
            t.id === id && !t.isPaused
              ? { ...t, isPaused: true, pausedAt: new Date().toISOString() }
              : t,
          ),
        }))
      },

      resumeTimer: (id) => {
        set((s) => ({
          activeTimers: s.activeTimers.map((t) => {
            if (t.id !== id || !t.isPaused || !t.pausedAt) return t
            const pauseDuration = Date.now() - new Date(t.pausedAt).getTime()
            return {
              ...t,
              isPaused: false,
              pausedAt: undefined,
              accumulatedMs: t.accumulatedMs + pauseDuration,
            }
          }),
        }))
      },

      stopTimer: (id) => {
        const timer = get().activeTimers.find((t) => t.id === id)
        if (!timer) return null
        const now = new Date()
        const duration = elapsed(timer, now)
        set((s) => ({ activeTimers: s.activeTimers.filter((t) => t.id !== id) }))
        return {
          projectId: timer.projectId,
          startTime: timer.startTime,
          endTime: now.toISOString(),
          duration,
          presetId: timer.presetId,
        }
      },

      getElapsedMs: (timer, now) => elapsed(timer, now),
    }),
    { name: STORAGE_KEYS.timers },
  ),
)
