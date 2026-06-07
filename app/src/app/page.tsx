'use client'

import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import { Plus, Sprout } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { PresetCard } from '@/components/presets/PresetCard'
import { StartTimerModal } from '@/components/timers/StartTimerModal'
import { StopwatchCard } from '@/components/timers/StopwatchCard'
import { TimerCard } from '@/components/timers/TimerCard'
import { GoalProgress } from '@/components/projects/GoalProgress'
import { useMounted } from '@/hooks/useMounted'
import { usePresets } from '@/hooks/usePresets'
import { useSessions } from '@/hooks/useSessions'
import { useTimerStore } from '@/store/timerStore'
import { useProjectStore } from '@/store/projectStore'
import { formatShortDuration } from '@/lib/formatters'

function greeting(hour: number): string {
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function DashboardPage() {
  const mounted = useMounted()
  const [startOpen, setStartOpen] = useState(false)

  const { suggestedPresets } = usePresets()
  const activeTimers = useTimerStore((s) => s.activeTimers)
  const projects = useProjectStore((s) => s.projects)
  const { getSessionsForProject, getTotalDuration } = useSessions()

  const today = useMemo(() => {
    const perProject = projects
      .map((p) => ({ project: p, ms: getTotalDuration(getSessionsForProject(p.id, 'day')) }))
      .filter((x) => x.ms > 0)
      .sort((a, b) => b.ms - a.ms)
    const total = perProject.reduce((sum, x) => sum + x.ms, 0)
    const max = perProject[0]?.ms ?? 0
    return { perProject, total, max }
  }, [projects, getSessionsForProject, getTotalDuration])

  const goalProjects = projects.filter(
    (p) => p.goals.daily || p.goals.weekly || p.goals.monthly,
  )

  if (!mounted) {
    return <div className="h-40 animate-pulse rounded-xl bg-forest-surface" />
  }

  const now = new Date()

  return (
    <div className="space-y-10">
      {/* 1. Greeting header */}
      <header>
        <h1 className="font-display text-4xl text-forest-text md:text-5xl">
          {greeting(now.getHours())}.
        </h1>
        <p className="mt-1 font-body text-lg text-forest-muted">
          {format(now, 'EEEE, d MMMM')} · Here&apos;s your grove.
        </p>
      </header>

      {/* 2. Quick Start */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-2xl text-forest-text">Quick Start</h2>
          <Button onClick={() => setStartOpen(true)} size="sm">
            <Plus size={18} /> New Timer
          </Button>
        </div>
        {suggestedPresets.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {suggestedPresets.map((preset) => (
              <PresetCard key={preset.id} preset={preset} />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-forest-border bg-forest-surface/50 px-4 py-6 text-center font-body text-forest-muted">
            No presets yet. Start a timer and save it as a preset for one-click access.
          </p>
        )}
      </section>

      {/* 3. Active Timers */}
      <section>
        <h2 className="mb-3 font-display text-2xl text-forest-text">Active Timers</h2>
        {activeTimers.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-forest-border bg-forest-surface/50 px-4 py-10 text-center">
            <Sprout className="text-forest-green-light" size={32} />
            <p className="font-body text-forest-muted">No timers running. Start one above.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {activeTimers.map((timer) =>
              timer.type === 'countdown' ? (
                <TimerCard key={timer.id} timer={timer} />
              ) : (
                <StopwatchCard key={timer.id} timer={timer} />
              ),
            )}
          </div>
        )}
      </section>

      {/* 4. Today's Summary */}
      <section>
        <h2 className="mb-3 font-display text-2xl text-forest-text">Today&apos;s Summary</h2>
        <div className="rounded-xl bg-forest-surface p-5 shadow-warm">
          <p className="font-display text-3xl text-forest-text">
            {today.total > 0 ? formatShortDuration(today.total) : '—'}
          </p>
          <p className="mb-4 font-body text-sm text-forest-muted">worked today</p>
          {today.perProject.length > 0 ? (
            <ul className="space-y-3">
              {today.perProject.map(({ project, ms }) => (
                <li key={project.id} className="flex items-center gap-3">
                  <span
                    className="h-3 w-3 flex-shrink-0 rounded-full"
                    style={{ backgroundColor: project.colour }}
                  />
                  <span className="w-32 truncate font-body text-forest-text">{project.name}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-forest-surface-2">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${today.max > 0 ? (ms / today.max) * 100 : 0}%`,
                        backgroundColor: project.colour,
                      }}
                    />
                  </div>
                  <span className="tabular w-20 text-right font-body text-sm text-forest-muted">
                    {formatShortDuration(ms)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-body text-forest-muted">Nothing logged yet today.</p>
          )}
        </div>
      </section>

      {/* 5. Goals at a Glance */}
      {goalProjects.length > 0 && (
        <section>
          <h2 className="mb-3 font-display text-2xl text-forest-text">Goals at a Glance</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {goalProjects.map((project) => (
              <div key={project.id} className="rounded-xl bg-forest-surface p-4 shadow-warm">
                <div className="mb-2 flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: project.colour }}
                  />
                  <span className="font-display text-lg text-forest-text">{project.name}</span>
                </div>
                <GoalProgress project={project} period="weekly" />
              </div>
            ))}
          </div>
        </section>
      )}

      <StartTimerModal open={startOpen} onClose={() => setStartOpen(false)} />
    </div>
  )
}
