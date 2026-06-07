'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play, Square } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { StopSessionModal } from '@/components/timers/StopSessionModal'
import { useTimerStore } from '@/store/timerStore'
import { useProjectStore } from '@/store/projectStore'
import { useSessionStore } from '@/store/sessionStore'
import { useTimer } from '@/hooks/useTimer'
import { formatClock } from '@/lib/formatters'
import { playBell } from '@/lib/audio'
import type { ActiveTimer } from '@/types'

interface TimerCardProps {
  timer: ActiveTimer
}

const RING_SIZE = 132
const RING_STROKE = 8
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

export function TimerCard({ timer }: TimerCardProps) {
  const now = useTimer()
  const getElapsedMs = useTimerStore((s) => s.getElapsedMs)
  const pauseTimer = useTimerStore((s) => s.pauseTimer)
  const resumeTimer = useTimerStore((s) => s.resumeTimer)
  const stopTimer = useTimerStore((s) => s.stopTimer)
  const projects = useProjectStore((s) => s.projects)
  const addSession = useSessionStore((s) => s.addSession)

  const [stopOpen, setStopOpen] = useState(false)
  const [flashing, setFlashing] = useState(false)
  const completedRef = useRef(false)

  const project = projects.find((p) => p.id === timer.projectId)
  const colour = project?.colour ?? '#6b7d5e'

  const target = timer.targetDuration ?? 0
  const remaining = Math.max(0, target - getElapsedMs(timer, now))
  const fraction = target > 0 ? remaining / target : 0

  // Auto-complete exactly once when the countdown reaches zero.
  useEffect(() => {
    if (remaining > 0 || completedRef.current || target <= 0) return
    completedRef.current = true
    playBell()
    setFlashing(true)
    const res = stopTimer(timer.id)
    if (res) {
      addSession({
        projectId: res.projectId,
        startTime: res.startTime,
        endTime: res.endTime,
        duration: res.duration,
        note: undefined,
      })
    }
  }, [remaining, target, timer.id, stopTimer, addSession])

  const dashOffset = RING_CIRCUMFERENCE * (1 - fraction)

  return (
    <div
      className={`rounded-2xl bg-forest-surface p-6 shadow-warm ${
        flashing ? 'animate-completion-flash' : ''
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
            {timer.isPaused ? 'Paused' : 'Counting down'}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-6">
        <div className="relative shrink-0" style={{ width: RING_SIZE, height: RING_SIZE }}>
          <svg
            width={RING_SIZE}
            height={RING_SIZE}
            viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
            className="-rotate-90"
            aria-hidden
          >
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              fill="none"
              strokeWidth={RING_STROKE}
              className="stroke-forest-surface-2"
            />
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              fill="none"
              strokeWidth={RING_STROKE}
              strokeLinecap="round"
              stroke={colour}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 0.95s linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-2xl tabular text-forest-text">
              {formatClock(remaining)}
            </span>
            <span className="font-body text-xs uppercase tracking-wide text-forest-muted">
              left
            </span>
          </div>
        </div>
      </div>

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
