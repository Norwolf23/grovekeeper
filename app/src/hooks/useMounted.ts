'use client'

import { useEffect, useState } from 'react'

/**
 * True only after the first client render. Used to gate localStorage-backed
 * (persisted Zustand) and time-dependent UI so server and client markup match
 * on the initial render — avoids hydration mismatches.
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted
}
