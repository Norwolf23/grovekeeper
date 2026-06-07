'use client'

import { Pencil, Trash2 } from 'lucide-react'
import { GoalProgress } from '@/components/projects/GoalProgress'
import { useSessions } from '@/hooks/useSessions'
import { formatShortDuration } from '@/lib/formatters'
import type { Project, GoalPeriod, TimeRange } from '@/types'

interface ProjectCardProps {
  project: Project
  onEdit: (project: Project) => void
  onDelete: (project: Project) => void
}

const STAT_RANGES: { label: string; range: Extract<TimeRange, 'day' | 'week' | 'month'> }[] = [
  { label: 'Today', range: 'day' },
  { label: 'This Week', range: 'week' },
  { label: 'This Month', range: 'month' },
]

const GOAL_PERIODS: GoalPeriod[] = ['daily', 'weekly', 'monthly']

export function ProjectCard({ project, onEdit, onDelete }: ProjectCardProps) {
  const { getSessionsForProject, getTotalDuration } = useSessions()

  const activeGoals = GOAL_PERIODS.filter((period) => !!project.goals[period])

  return (
    <article className="rounded-2xl border border-forest-border bg-forest-surface p-5 shadow-warm">
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="mt-1 h-5 w-5 shrink-0 rounded-md shadow-warm"
            style={{ backgroundColor: project.colour }}
            aria-hidden
          />
          <div>
            <h3 className="font-display text-2xl leading-tight text-forest-text">{project.name}</h3>
            {project.description && (
              <p className="mt-0.5 font-body text-sm text-forest-muted">{project.description}</p>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(project)}
            className="rounded-lg p-2 text-forest-muted transition-colors hover:bg-forest-surface-2 hover:text-forest-text"
            aria-label={`Edit ${project.name}`}
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(project)}
            className="rounded-lg p-2 text-forest-muted transition-colors hover:bg-forest-surface-2 hover:text-forest-danger"
            aria-label={`Delete ${project.name}`}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </header>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {STAT_RANGES.map(({ label, range }) => (
          <div
            key={range}
            className="rounded-xl border border-forest-border bg-forest-surface-2 px-3 py-2 text-center"
          >
            <p className="font-body text-xs uppercase tracking-wide text-forest-muted">{label}</p>
            <p className="tabular mt-1 font-display text-lg text-forest-text">
              {formatShortDuration(getTotalDuration(getSessionsForProject(project.id, range)))}
            </p>
          </div>
        ))}
      </div>

      {activeGoals.length > 0 && (
        <div className="mt-4 space-y-3">
          {activeGoals.map((period) => (
            <GoalProgress key={period} project={project} period={period} />
          ))}
        </div>
      )}
    </article>
  )
}
