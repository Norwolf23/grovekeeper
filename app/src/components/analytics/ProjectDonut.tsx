'use client'

import { useMemo, useState } from 'react'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { useAnalytics } from '@/hooks/useAnalytics'
import type { DonutDatum } from '@/lib/analytics'

type Period = 'week' | 'month' | 'all'

const PERIODS: { value: Period; label: string }[] = [
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'all', label: 'All Time' },
]

function formatHoursValue(hours: number): string {
  return `${Number.isInteger(hours) ? hours : hours.toFixed(1)}h`
}

export function ProjectDonut() {
  const { getProjectTotals } = useAnalytics()
  const [period, setPeriod] = useState<Period>('week')

  const data = useMemo<DonutDatum[]>(() => getProjectTotals(period), [getProjectTotals, period])

  const totalHours = useMemo(() => data.reduce((sum, d) => sum + d.hours, 0), [data])

  return (
    <div className="bg-forest-surface rounded-xl shadow-warm p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="font-display text-xl text-forest-text">Where your time grows</h3>
        <div className="flex overflow-hidden rounded-md border border-forest-border">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => setPeriod(p.value)}
              className={`px-2.5 py-1 text-xs font-body transition-colors ${
                period === p.value
                  ? 'bg-forest-green text-forest-surface'
                  : 'bg-forest-surface-2 text-forest-muted hover:text-forest-text'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex h-[300px] items-center justify-center">
          <p className="font-body italic text-forest-muted">No time logged this period yet.</p>
        </div>
      ) : (
        <div className="relative h-[300px]">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={data} dataKey="hours" nameKey="name" innerRadius={60} outerRadius={90}>
                {data.map((entry) => (
                  <Cell key={entry.projectId} fill={entry.colour} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#e0d8c8',
                  border: '1px solid #c8b99a',
                  borderRadius: 8,
                  color: '#2c2416',
                }}
                formatter={(value: number, name: string) => [formatHoursValue(value), name]}
              />
              <Legend wrapperStyle={{ fontSize: 12, color: '#6b5a3e' }} />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
            style={{ paddingBottom: 32 }}>
            <span className="tabular font-display text-2xl text-forest-text">
              {formatHoursValue(totalHours)}
            </span>
            <span className="font-body text-xs text-forest-muted">total</span>
          </div>
        </div>
      )}
    </div>
  )
}
