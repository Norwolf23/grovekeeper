'use client'

interface ProgressBarProps {
  /** 0..1+ — bar fill is capped at 1, but callers may show real % in text. */
  progress: number
  colour?: string
  height?: number
  label?: string
}

export function ProgressBar({ progress, colour = '#2d6a4f', height = 8, label }: ProgressBarProps) {
  const width = Math.min(1, Math.max(0, progress)) * 100
  const pct = Math.round(progress * 100)

  return (
    <div className="w-full">
      {label && (
        <div className="mb-1 flex items-center justify-between text-sm text-forest-muted">
          <span>{label}</span>
          <span className="tabular font-semibold text-forest-text">{pct}%</span>
        </div>
      )}
      <div
        className="w-full overflow-hidden rounded-full bg-forest-surface-2"
        style={{ height }}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${width}%`, backgroundColor: colour }}
        />
      </div>
    </div>
  )
}
