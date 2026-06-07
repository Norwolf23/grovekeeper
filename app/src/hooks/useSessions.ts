'use client'

import { useCallback } from 'react'
import { startOfDay, startOfWeek, startOfMonth, endOfDay, isWithinInterval } from 'date-fns'
import { useSessionStore } from '@/store/sessionStore'
import type { Session, TimeRange } from '@/types'

const WEEK_START = { weekStartsOn: 1 as const }

export function getTotalDuration(sessions: Session[]): number {
  return sessions.reduce((sum, s) => sum + s.duration, 0)
}

export function useSessions() {
  const sessions = useSessionStore((s) => s.sessions)

  const getSessionsForProject = useCallback(
    (projectId: string, range: TimeRange): Session[] => {
      const now = new Date()
      let start: Date | null = null
      if (range === 'day') start = startOfDay(now)
      else if (range === 'week') start = startOfWeek(now, WEEK_START)
      else if (range === 'month') start = startOfMonth(now)

      return sessions.filter((s) => {
        if (s.projectId !== projectId) return false
        if (!start) return true
        return isWithinInterval(new Date(s.startTime), { start, end: endOfDay(now) })
      })
    },
    [sessions],
  )

  const getSessionsInRange = useCallback(
    (range: TimeRange): Session[] => {
      const now = new Date()
      let start: Date | null = null
      if (range === 'day') start = startOfDay(now)
      else if (range === 'week') start = startOfWeek(now, WEEK_START)
      else if (range === 'month') start = startOfMonth(now)
      if (!start) return sessions
      return sessions.filter((s) => isWithinInterval(new Date(s.startTime), { start: start!, end: endOfDay(now) }))
    },
    [sessions],
  )

  return { sessions, getSessionsForProject, getSessionsInRange, getTotalDuration }
}
