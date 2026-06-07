'use client'

import { useState } from 'react'
import { Pause, Play, Square } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { StopSessionModal } from '@/components/timers/StopSessionModal'
import { useTimerStore } from '@/store/timerStore'
import { useProjectStore } from '@/store/projectStore'
import { useTimer } from '@/hooks/useTimer'
import { formatClock } from '@/lib/formatters'
import type { ActiveTimer } from '@/types'

interface StopwatchCardProps {
  timer: ActiveTimer
}

const TWO_HOURS_MS = 7_200_000

export function StopwatchCard({ timer }: StopwatchCardProps) {
  const now = useTimer()
  const getElapsedMs = useTimerStore((s) => s.getElapsedMs)
  const pauseTimer = useTimerStore((s) => s.pauseTimer)
  const resumeTimer = useTimerStore((s) => s.resumeTimer)
  const projects = useProjectStore((s) => s.projects)

  const [stopOpen, setStopOpen] = useState(false)

  const project = projects.find((p) => p.id === timer.projectId)
  const colour = project?.colour ?? '#6b7d5e'
  const elapsed = getElapsedMs(timer, now)
  const overLong = elapsed > TWO_HOURS_MS

  return (
    <div
      className={`rounded-2xl bg-forest-surface p-6 shadow-warm transition-shadow ${
        overLong ? 'ring-2 ring-forest-accent' : ''
      }`}
      style={{ borderLeft: `4px solid ${colour}` }}
    >
      <div className="flex items-start justify-between gap-4">
        <p className="font-body text-lg text-forest-muted">
          {project?.name ?? 'Unknown project'}
        </p>
        <div className="flex items-center gap-2">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              timer.isPaused
                ? 'bg-forest-muted'
                : 'bg-forest-green-light animate-forest-pulse'
            }`}
            aria-hidden
          />
          <span className="font-body text-sm text-forest-muted">
            {timer.isPaused ? 'Paused' : 'Running'}
          </span>
        </div>
      </div>

      <p className="mt-3 font-display text-4xl tabular text-forest-text">
        {formatClock(elapsed)}
      </p>

      <div className="mt-5 flex items-center gap-3">
        {timer.isPaused ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => resumeTimer(timer.id)}
          >
            <Play size={16} />
            Resume
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => pauseTimer(timer.id)}
          >
            <Pause size={16} />
            Pause
          </Button>
        )}
        <Button variant="danger" size="sm" onClick={() => setStopOpen(true)}>
          <Square size={16} />
          Stop
        </Button>
      </div>

      <StopSessionModal
        timer={timer}
        open={stopOpen}
        onClose={() => setStopOpen(false)}
      />
    </div>
  )
}
