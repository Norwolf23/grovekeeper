'use client'

import { useState } from 'react'
import { Plus, TreePine, PencilLine } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { StartTimerModal } from '@/components/timers/StartTimerModal'
import { LogTimeModal } from '@/components/timers/LogTimeModal'
import { StopwatchCard } from '@/components/timers/StopwatchCard'
import { TimerCard } from '@/components/timers/TimerCard'
import { useMounted } from '@/hooks/useMounted'
import { useTimerStore } from '@/store/timerStore'

export default function TimersPage() {
  const mounted = useMounted()
  const [startOpen, setStartOpen] = useState(false)
  const [logOpen, setLogOpen] = useState(false)
  const activeTimers = useTimerStore((s) => s.activeTimers)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl text-forest-text">Timers</h1>
          <p className="font-body text-forest-muted">Everything currently growing.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={() => setLogOpen(true)}>
            <PencilLine size={18} /> Log time
          </Button>
          <Button onClick={() => setStartOpen(true)}>
            <Plus size={18} /> Start Timer
          </Button>
        </div>
      </header>

      {!mounted ? (
        <div className="h-40 animate-pulse rounded-xl bg-forest-surface" />
      ) : activeTimers.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-forest-border bg-forest-surface/50 px-4 py-16 text-center">
          <TreePine className="text-forest-green-light" size={40} />
          <p className="font-display text-xl text-forest-text">Your grove is quiet.</p>
          <p className="font-body text-forest-muted">Start a stopwatch or countdown to begin.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {activeTimers.map((timer) =>
            timer.type === 'countdown' ? (
              <TimerCard key={timer.id} timer={timer} />
            ) : (
              <StopwatchCard key={timer.id} timer={timer} />
            ),
          )}
        </div>
      )}

      <StartTimerModal open={startOpen} onClose={() => setStartOpen(false)} />
      <LogTimeModal open={logOpen} onClose={() => setLogOpen(false)} />
    </div>
  )
}
