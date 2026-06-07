'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { useAnalytics } from '@/hooks/useAnalytics'
import { useProjectStore } from '@/store/projectStore'

const AXIS_COLOUR = '#6b5a3e'

export function WeeklyBarChart() {
  const { weeklyBreakdown } = useAnalytics()
  const projects = useProjectStore((s) => s.projects)

  return (
    <div className="bg-forest-surface rounded-xl shadow-warm p-5">
      <h3 className="font-display text-xl text-forest-text">Weekly rhythm</h3>
      <p className="font-body text-sm text-forest-muted mb-4">
        Average hours per weekday (last 4 weeks)
      </p>

      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={weeklyBreakdown} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <XAxis
              dataKey="day"
              tick={{ fill: AXIS_COLOUR, fontSize: 12 }}
              tickLine={{ stroke: AXIS_COLOUR }}
              axisLine={{ stroke: AXIS_COLOUR }}
            />
            <YAxis
              tick={{ fill: AXIS_COLOUR, fontSize: 12 }}
              tickLine={{ stroke: AXIS_COLOUR }}
              axisLine={{ stroke: AXIS_COLOUR }}
              unit="h"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#e0d8c8',
                border: '1px solid #c8b99a',
                borderRadius: 8,
                color: '#2c2416',
              }}
              cursor={{ fill: 'rgba(45, 106, 79, 0.08)' }}
            />
            <Legend wrapperStyle={{ fontSize: 12, color: AXIS_COLOUR }} />
            {projects.map((p) => (
              <Bar key={p.id} dataKey={p.id} name={p.name} stackId="a" fill={p.colour} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
