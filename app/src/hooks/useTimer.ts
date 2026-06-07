'use client'

import { useEffect, useState } from 'react'

/**
 * Ticks every second and returns a fresh `Date`. Components pass this into
 * `timerStore.getElapsedMs(timer, now)` to render live elapsed time without
 * storing any elapsed value themselves.
 */
export function useTimer(active: boolean = true): Date {
  const [now, setNow] = useState<Date>(() => new Date())

  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [active])

  return now
}
