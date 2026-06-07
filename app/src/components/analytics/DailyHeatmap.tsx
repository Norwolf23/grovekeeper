'use client'

import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import { useAnalytics } from '@/hooks/useAnalytics'
import { useProjectStore } from '@/store/projectStore'
import { formatHours } from '@/lib/formatters'
import type { HeatmapDay } from '@/lib/analytics'

interface Tooltip {
  day: HeatmapDay
  x: number
  y: number
}

/** Hex colour → rgba string at the given alpha. */
function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function DailyHeatmap() {
  const { getHeatmapData } = useAnalytics()
  const projects = useProjectStore((s) => s.projects)
  const [tooltip, setTooltip] = useState<Tooltip | null>(null)

  const data = useMemo<HeatmapDay[]>(() => getHeatmapData(90), [getHeatmapData])

  const projectMap = useMemo(() => {
    const m = new Map<string, { name: string; colour: string }>()
    for (const p of projects) m.set(p.id, { name: p.name, colour: p.colour })
    return m
  }, [projects])

  const maxMs = useMemo(
    () => data.reduce((max, d) => Math.max(max, d.totalMs), 0),
    [data],
  )

  // Group into GitHub-style columns of weeks, each column is 7 days (Mon..Sun).
  const weeks = useMemo<HeatmapDay[][]>(() => {
    if (data.length === 0) return []
    const cols: HeatmapDay[][] = []
    // Pad the start so the first day lands on its weekday row (Mon=0..Sun=6).
    const first = new Date(`${data[0].date}T00:00:00`)
    const firstRow = (first.getDay() + 6) % 7
    let current: HeatmapDay[] = []
    for (let i = 0; i < firstRow; i++) {
      // Padding placeholders rendered as empty cells.
      current.push({ date: '', totalMs: 0, byProject: {} })
    }
    for (const day of data) {
      current.push(day)
      if (current.length === 7) {
        cols.push(current)
        current = []
      }
    }
    if (current.length > 0) cols.push(current)
    return cols
  }, [data])

  function cellColour(day: HeatmapDay): string {
    if (!day.date || day.totalMs === 0) return ''
    // Most-worked project that day.
    let topId: string | null = null
    let topMs = -1
    for (const [pid, ms] of Object.entries(day.byProject)) {
      if (ms > topMs) {
        topMs = ms
        topId = pid
      }
    }
    const colour = (topId && projectMap.get(topId)?.colour) || '#2d6a4f'
    const ratio = maxMs > 0 ? day.totalMs / maxMs : 0
    const alpha = 0.15 + ratio * 0.85
    return hexToRgba(colour, alpha)
  }

  function breakdownFor(day: HeatmapDay): { name: string; colour: string; ms: number }[] {
    return Object.entries(day.byProject)
      .map(([pid, ms]) => ({
        name: projectMap.get(pid)?.name ?? 'Unknown',
        colour: projectMap.get(pid)?.colour ?? '#2d6a4f',
        ms,
      }))
      .sort((a, b) => b.ms - a.ms)
  }

  return (
    <div className="relative bg-forest-surface rounded-xl shadow-warm p-5">
      <h3 className="font-display text-xl text-forest-text mb-4">Last 90 days</h3>

      <div className="flex gap-1 overflow-x-auto pb-1">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((day, di) => {
              const isEmpty = !day.date || day.totalMs === 0
              const bg = cellColour(day)
              return (
                <div
                  key={di}
                  className={`h-[14px] w-[14px] rounded-sm ${isEmpty ? 'bg-forest-surface-2' : ''}`}
                  style={!isEmpty ? { backgroundColor: bg } : undefined}
                  onMouseEnter={(e) => {
                    if (!day.date) return
                    const rect = e.currentTarget.getBoundingClientRect()
                    const parent = e.currentTarget.closest('div.relative')?.getBoundingClientRect()
                    setTooltip({
                      day,
                      x: rect.left - (parent?.left ?? 0) + rect.width / 2,
                      y: rect.top - (parent?.top ?? 0),
                    })
                  }}
                  onMouseLeave={() => setTooltip(null)}
                />
              )
            })}
          </div>
        ))}
      </div>

      {tooltip && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-forest-border bg-forest-surface-2 px-3 py-2 text-xs text-forest-text shadow-warm"
          style={{ left: tooltip.x, top: tooltip.y - 6 }}
        >
          <div className="font-display text-sm">
            {format(new Date(`${tooltip.day.date}T00:00:00`), 'EEE, MMM d, yyyy')}
          </div>
          <div className="tabular text-forest-muted">
            {tooltip.day.totalMs > 0 ? formatHours(tooltip.day.totalMs) : 'No time logged'}
          </div>
          {breakdownFor(tooltip.day).map((b) => (
            <div key={b.name} className="mt-1 flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: b.colour }} />
              <span>{b.name}</span>
              <span className="tabular ml-auto text-forest-muted">{formatHours(b.ms)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
