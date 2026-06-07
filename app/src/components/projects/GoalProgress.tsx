'use client'

import { ProgressBar } from '@/components/ui/ProgressBar'
import { useSessions } from '@/hooks/useSessions'
import { msToHours } from '@/lib/formatters'
import type { Project, GoalPeriod } from '@/types'

interface GoalProgressProps {
  project: Project
  period: GoalPeriod
}

const RANGE_FOR_PERIOD = {
  daily: 'day',
  weekly: 'week',
  monthly: 'month',
} as const

const LABEL_FOR_PERIOD: Record<GoalPeriod, string> = {
  daily: 'Daily goal',
  weekly: 'Weekly goal',
  monthly: 'Monthly goal',
}

export function GoalProgress({ project, period }: GoalProgressProps) {
  const { getSessionsForProject, getTotalDuration } = useSessions()

  const goalHours = project.goals[period]
  if (!goalHours) return null

  const totalMs = getTotalDuration(getSessionsForProject(project.id, RANGE_FOR_PERIOD[period]))
  const progress = totalMs / (goalHours * 3_600_000)

  return (
    <div className="space-y-1">
      <ProgressBar progress={progress} colour={project.colour} label={LABEL_FOR_PERIOD[period]} />
      <p className="tabular text-right text-xs text-forest-muted">
        {msToHours(totalMs)}h / {goalHours}h
      </p>
    </div>
  )
}
