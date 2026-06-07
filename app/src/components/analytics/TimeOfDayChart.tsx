'use client'

import { useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts'
import { useAnalytics } from '@/hooks/useAnalytics'
import { useProjectStore } from '@/store/projectStore'
import type { HourDatum } from '@/lib/analytics'

const AXIS_COLOUR = '#6b5a3e'
const DAY_FILL = '#2d6a4f'
const NIGHT_FILL = '#1a3d2b'

const HOUR_LABELS: Record<number, string> = {
  0: '12am',
  6: '6am',
  12: '12pm',
  18: '6pm',
  23: '11pm',
}

function formatHourTick(hour: number): string {
  return HOUR_LABELS[hour] ?? ''
}

export function TimeOfDayChart() {
  const { getTimeOfDayDistribution } = useAnalytics()
  const projects = useProjectStore((s) => s.projects)
  const [projectId, setProjectId] = useState<string | undefined>(undefined)

  const data = useMemo<HourDatum[]>(
    () => getTimeOfDayDistribution(projectId),
    [getTimeOfDayDistribution, projectId],
  )

  return (
    <div className="bg-forest-surface rounded-xl shadow-warm p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="font-display text-xl text-forest-text">Time of day</h3>
        <select
          value={projectId ?? ''}
          onChange={(e) => setProjectId(e.target.value === '' ? undefined : e.target.value)}
          className="rounded-md border border-forest-border bg-forest-surface-2 px-2 py-1 text-sm text-forest-text font-body"
        >
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <XAxis
              dataKey="hour"
              tickFormatter={formatHourTick}
              interval={0}
              tick={{ fill: AXIS_COLOUR, fontSize: 12 }}
              tickLine={{ stroke: AXIS_COLOUR }}
              axisLine={{ stroke: AXIS_COLOUR }}
            />
            <YAxis
              tick={{ fill: AXIS_COLOUR, fontSize: 12 }}
              tickLine={{ stroke: AXIS_COLOUR }}
              axisLine={{ stroke: AXIS_COLOUR }}
              unit="m"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#e0d8c8',
                border: '1px solid #c8b99a',
                borderRadius: 8,
                color: '#2c2416',
              }}
              cursor={{ fill: 'rgba(45, 106, 79, 0.08)' }}
              labelFormatter={(hour: number) =>
                `${((hour + 11) % 12) + 1}${hour < 12 ? 'am' : 'pm'}`
              }
              formatter={(value: number) => [`${value} min`, 'Logged']}
            />
            <Bar dataKey="minutes">
              {data.map((d) => (
                <Cell key={d.hour} fill={d.hour >= 22 ? NIGHT_FILL : DAY_FILL} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 flex items-center gap-2 font-body text-xs text-forest-muted">
        <span className="inline-block h-3 w-3 rounded-sm" style={{ backgroundColor: NIGHT_FILL }} />
        Late-night hours (10pm and later) are shown in a deeper shade.
      </p>
    </div>
  )
}
