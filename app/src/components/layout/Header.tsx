'use client'

import { Menu } from 'lucide-react'
import { useUIStore } from '@/store/uiStore'
import { useTimerStore } from '@/store/timerStore'
import { IntervalBeepRunner } from '@/components/timers/IntervalBeepRunner'

export function Header() {
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)
  const activeCount = useTimerStore((s) => s.activeTimers.length)

  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-forest-border bg-forest-bg/85 px-5 py-3 backdrop-blur md:px-10">
      {/* Mounts the global interval-beep watcher once. */}
      <IntervalBeepRunner />

      <button
        onClick={toggleSidebar}
        className="rounded-md p-2 text-forest-text hover:bg-forest-surface-2 md:hidden"
        aria-label="Open menu"
      >
        <Menu size={22} />
      </button>

      <span className="font-display text-lg text-forest-text md:hidden">Grovekeeper</span>

      <div className="ml-auto flex items-center gap-2">
        {activeCount > 0 && (
          <span className="flex items-center gap-2 rounded-full bg-forest-surface px-3 py-1.5 text-sm text-forest-muted shadow-warm">
            <span className="h-2 w-2 animate-forest-pulse rounded-full bg-forest-green-light" />
            {activeCount} running
          </span>
        )}
      </div>
    </header>
  )
}
