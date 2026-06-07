'use client'

import { useIntervalBeep } from '@/hooks/useIntervalBeep'

/** Headless component — mounts the interval-beep watcher app-wide. */
export function IntervalBeepRunner() {
  useIntervalBeep()
  return null
}
