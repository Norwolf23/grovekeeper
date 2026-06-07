'use client'

import { useMemo } from 'react'
import { useSessionStore } from '@/store/sessionStore'
import { useProjectStore } from '@/store/projectStore'
import { useSettingsStore } from '@/store/settingsStore'
import {
  getHeatmapData,
  getWeeklyBreakdown,
  getTimeOfDayDistribution,
  getProjectTotals,
  getInsights,
  type HeatmapDay,
  type WeekdayDatum,
  type HourDatum,
  type DonutDatum,
} from '@/lib/analytics'

export function useAnalytics() {
  const sessions = useSessionStore((s) => s.sessions)
  const projects = useProjectStore((s) => s.projects)
  const settings = useSettingsStore((s) => s.settings)

  const heatmap = useMemo(() => (days: number): HeatmapDay[] => getHeatmapData(sessions, days), [sessions])

  const weeklyBreakdown = useMemo<WeekdayDatum[]>(
    () => getWeeklyBreakdown(sessions, projects),
    [sessions, projects],
  )

  const timeOfDay = useMemo(
    () => (projectId?: string): HourDatum[] => getTimeOfDayDistribution(sessions, projectId),
    [sessions],
  )

  const projectTotals = useMemo(
    () => (period: 'week' | 'month' | 'all'): DonutDatum[] => getProjectTotals(sessions, projects, period),
    [sessions, projects],
  )

  const insights = useMemo<string[]>(
    () => getInsights(sessions, projects, settings),
    [sessions, projects, settings],
  )

  return {
    getHeatmapData: heatmap,
    weeklyBreakdown,
    getTimeOfDayDistribution: timeOfDay,
    getProjectTotals: projectTotals,
    insights,
  }
}
