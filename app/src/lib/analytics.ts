// Insight + chart calculation logic. All pure functions over sessions/projects.

import {
  startOfDay,
  startOfWeek,
  startOfMonth,
  endOfDay,
  eachDayOfInterval,
  subDays,
  format,
  isWithinInterval,
  differenceInCalendarDays,
} from 'date-fns'
import type { Project, Session, Settings } from '@/types'

const HOUR_MS = 3_600_000
const WEEK_START = { weekStartsOn: 1 as const } // Monday

export interface HeatmapDay {
  date: string // 'yyyy-MM-dd'
  totalMs: number
  byProject: Record<string, number>
}

export interface WeekdayDatum {
  day: string // Mon..Sun
  [projectId: string]: number | string
}

export interface HourDatum {
  hour: number // 0..23
  minutes: number
}

export interface DonutDatum {
  projectId: string
  name: string
  colour: string
  ms: number
  hours: number
}

/** Sessions overlapping a [start, end] window, keyed by start time. */
function sessionsInRange(sessions: Session[], start: Date, end: Date): Session[] {
  return sessions.filter((s) => {
    const t = new Date(s.startTime)
    return isWithinInterval(t, { start, end })
  })
}

export function getTotalDuration(sessions: Session[]): number {
  return sessions.reduce((sum, s) => sum + s.duration, 0)
}

/** Heatmap data for the last `days` days (default 90). */
export function getHeatmapData(sessions: Session[], days: number): HeatmapDay[] {
  const end = endOfDay(new Date())
  const start = startOfDay(subDays(end, days - 1))
  const allDays = eachDayOfInterval({ start, end })

  const buckets = new Map<string, HeatmapDay>()
  for (const d of allDays) {
    const key = format(d, 'yyyy-MM-dd')
    buckets.set(key, { date: key, totalMs: 0, byProject: {} })
  }

  for (const s of sessions) {
    const key = format(new Date(s.startTime), 'yyyy-MM-dd')
    const bucket = buckets.get(key)
    if (!bucket) continue
    bucket.totalMs += s.duration
    bucket.byProject[s.projectId] = (bucket.byProject[s.projectId] ?? 0) + s.duration
  }

  return allDays.map((d) => buckets.get(format(d, 'yyyy-MM-dd'))!)
}

/** Hours per project per day of week, averaged over the last 4 weeks. */
export function getWeeklyBreakdown(sessions: Session[], projects: Project[]): WeekdayDatum[] {
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const now = new Date()
  const windowStart = startOfWeek(subDays(now, 21), WEEK_START) // 4 weeks back, Monday
  const recent = sessions.filter((s) => new Date(s.startTime) >= windowStart)

  // totals[dayIndex][projectId] = ms summed across the 4 weeks
  const totals: Record<number, Record<string, number>> = {}
  for (let i = 0; i < 7; i++) totals[i] = {}

  for (const s of recent) {
    const d = new Date(s.startTime)
    // JS getDay: 0=Sun..6=Sat → convert to Mon=0..Sun=6
    const dayIndex = (d.getDay() + 6) % 7
    totals[dayIndex][s.projectId] = (totals[dayIndex][s.projectId] ?? 0) + s.duration
  }

  return dayNames.map((day, i) => {
    const datum: WeekdayDatum = { day }
    for (const p of projects) {
      const ms = totals[i][p.id] ?? 0
      datum[p.id] = Math.round((ms / HOUR_MS / 4) * 100) / 100 // averaged over 4 weeks
    }
    return datum
  })
}

/** 24 buckets — minutes worked in each hour of day. */
export function getTimeOfDayDistribution(sessions: Session[], projectId?: string): HourDatum[] {
  const buckets = new Array(24).fill(0)
  const filtered = projectId ? sessions.filter((s) => s.projectId === projectId) : sessions
  for (const s of filtered) {
    const hour = new Date(s.startTime).getHours()
    buckets[hour] += s.duration
  }
  return buckets.map((ms, hour) => ({ hour, minutes: Math.round(ms / 60_000) }))
}

/** Per-project totals over a period for the donut chart. */
export function getProjectTotals(
  sessions: Session[],
  projects: Project[],
  period: 'week' | 'month' | 'all',
): DonutDatum[] {
  const now = new Date()
  let scoped = sessions
  if (period === 'week') scoped = sessionsInRange(sessions, startOfWeek(now, WEEK_START), endOfDay(now))
  else if (period === 'month') scoped = sessionsInRange(sessions, startOfMonth(now), endOfDay(now))

  return projects
    .map((p) => {
      const ms = scoped.filter((s) => s.projectId === p.id).reduce((sum, s) => sum + s.duration, 0)
      return { projectId: p.id, name: p.name, colour: p.colour, ms, hours: Math.round((ms / HOUR_MS) * 100) / 100 }
    })
    .filter((d) => d.ms > 0)
}

/** Longest run of consecutive calendar days with at least one session. */
function longestStreak(sessions: Session[]): number {
  if (sessions.length === 0) return 0
  const days = Array.from(new Set(sessions.map((s) => format(new Date(s.startTime), 'yyyy-MM-dd')))).sort()
  let best = 1
  let current = 1
  for (let i = 1; i < days.length; i++) {
    const gap = differenceInCalendarDays(new Date(days[i]), new Date(days[i - 1]))
    if (gap === 1) {
      current += 1
      best = Math.max(best, current)
    } else {
      current = 1
    }
  }
  return best
}

const HOUR_LABEL = (h: number): string => {
  if (h === 0) return '12am'
  if (h === 12) return '12pm'
  return h < 12 ? `${h}am` : `${h - 12}pm`
}

/**
 * Auto-generated insight strings. Only insights with supporting data are
 * returned. If fewer than 3 sessions exist, a single "young grove" line.
 */
export function getInsights(sessions: Session[], projects: Project[], _settings: Settings): string[] {
  if (sessions.length < 3) {
    return ['Your grove is still young. Start a few sessions and insights will grow here.']
  }

  const insights: string[] = []
  const now = new Date()
  const projectById = new Map(projects.map((p) => [p.id, p]))

  // 1. Peak focus window — hour with most total ms, avg session length there.
  const byHour = getTimeOfDayDistribution(sessions)
  const peak = byHour.reduce((a, b) => (b.minutes > a.minutes ? b : a), byHour[0])
  if (peak.minutes > 0) {
    const peakSessions = sessions.filter((s) => new Date(s.startTime).getHours() === peak.hour)
    const avgMin = Math.round(getTotalDuration(peakSessions) / peakSessions.length / 60_000)
    insights.push(
      `Your peak focus window is ${HOUR_LABEL(peak.hour)}–${HOUR_LABEL((peak.hour + 1) % 24)} — sessions average ${avgMin} min`,
    )
  }

  // 2. Hours after 10PM this week, by busiest such project.
  const weekStart = startOfWeek(now, WEEK_START)
  const lateThisWeek = sessions.filter(
    (s) => new Date(s.startTime) >= weekStart && new Date(s.startTime).getHours() >= 22,
  )
  if (lateThisWeek.length > 0) {
    const byProj = new Map<string, number>()
    for (const s of lateThisWeek) byProj.set(s.projectId, (byProj.get(s.projectId) ?? 0) + s.duration)
    const [topId, topMs] = [...byProj.entries()].sort((a, b) => b[1] - a[1])[0]
    const hours = Math.round((topMs / HOUR_MS) * 10) / 10
    const name = projectById.get(topId)?.name ?? 'a project'
    insights.push(`You worked ${hours}h after 10PM on ${name} this week`)
  }

  // 3. Most productive day of week (average hours).
  const weekday = getWeeklyBreakdown(sessions, projects)
  const dayTotals = weekday.map((d) => {
    const total = projects.reduce((sum, p) => sum + (Number(d[p.id]) || 0), 0)
    return { day: d.day as string, hours: total }
  })
  const bestDay = dayTotals.reduce((a, b) => (b.hours > a.hours ? b : a), dayTotals[0])
  if (bestDay.hours > 0) {
    insights.push(`Most productive day: ${bestDay.day} (${bestDay.hours.toFixed(1)} hours average)`)
  }

  // 4. Weekly goal progress for the first project with a weekly goal.
  const goalProject = projects.find((p) => p.goals.weekly && p.goals.weekly > 0)
  if (goalProject?.goals.weekly) {
    const done =
      getTotalDuration(sessionsInRange(sessions, weekStart, endOfDay(now)).filter((s) => s.projectId === goalProject.id)) /
      HOUR_MS
    const target = goalProject.goals.weekly
    const status = done >= target ? 'on track' : `${(target - done).toFixed(1)}h behind`
    insights.push(`${goalProject.name} goal: ${done.toFixed(1)}h of ${target}h weekly target — ${status}`)
  }

  // 5. Longest streak.
  const streak = longestStreak(sessions)
  if (streak > 1) {
    insights.push(`Longest streak: ${streak} consecutive days worked`)
  }

  // 6. This week vs last week.
  const lastWeekStart = startOfWeek(subDays(now, 7), WEEK_START)
  const thisWeekMs = getTotalDuration(sessionsInRange(sessions, weekStart, endOfDay(now)))
  const lastWeekMs = getTotalDuration(sessionsInRange(sessions, lastWeekStart, weekStart))
  if (lastWeekMs > 0) {
    const pct = Math.round(((thisWeekMs - lastWeekMs) / lastWeekMs) * 100)
    const sign = pct >= 0 ? '+' : ''
    insights.push(`This week vs last week: ${sign}${pct}% total hours`)
  }

  return insights
}
