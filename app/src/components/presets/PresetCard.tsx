'use client'

import { usePresetStore } from '@/store/presetStore'
import { useProjectStore } from '@/store/projectStore'
import { useTimerStore } from '@/store/timerStore'
import { relativeTime } from '@/lib/formatters'
import type { Preset } from '@/types'

interface PresetCardProps {
  preset: Preset
  onStart?: () => void
}

export function PresetCard({ preset, onStart }: PresetCardProps) {
  const project = useProjectStore((s) => s.projects.find((p) => p.id === preset.projectId))
  const startStopwatch = useTimerStore((s) => s.startStopwatch)
  const recordUsage = usePresetStore((s) => s.recordUsage)

  const handleStart = () => {
    startStopwatch(preset.projectId, preset.id)
    recordUsage(preset.id)
    onStart?.()
  }

  return (
    <button
      type="button"
      onClick={handleStart}
      className="group flex w-full items-center gap-3 rounded-2xl border border-forest-border bg-forest-surface p-4 text-left shadow-warm transition-all duration-150 hover:-translate-y-0.5 hover:bg-forest-surface-2 hover:shadow-warm-lg"
    >
      <span
        className="h-3 w-3 shrink-0 rounded-full"
        style={{ backgroundColor: project?.colour ?? 'var(--forest-muted)' }}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-lg leading-tight text-forest-text">{preset.name}</p>
        <p className="truncate font-body text-sm text-forest-muted">
          {project?.name ?? 'Unknown project'}
        </p>
        <p className="font-body text-xs text-forest-muted">last used {relativeTime(preset.lastUsed)}</p>
      </div>
    </button>
  )
}
