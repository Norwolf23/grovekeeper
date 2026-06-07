'use client'

import dynamic from 'next/dynamic'
import { useMounted } from '@/hooks/useMounted'
import { InsightCards } from '@/components/analytics/InsightCards'
import { DailyHeatmap } from '@/components/analytics/DailyHeatmap'

const chartLoading = () => (
  <div className="h-[340px] animate-pulse rounded-xl bg-forest-surface" />
)

// Recharts is client-only — load with ssr:false to avoid hydration errors.
const WeeklyBarChart = dynamic(
  () => import('@/components/analytics/WeeklyBarChart').then((m) => m.WeeklyBarChart),
  { ssr: false, loading: chartLoading },
)
const TimeOfDayChart = dynamic(
  () => import('@/components/analytics/TimeOfDayChart').then((m) => m.TimeOfDayChart),
  { ssr: false, loading: chartLoading },
)
const ProjectDonut = dynamic(
  () => import('@/components/analytics/ProjectDonut').then((m) => m.ProjectDonut),
  { ssr: false, loading: chartLoading },
)

export default function AnalyticsPage() {
  const mounted = useMounted()

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-4xl text-forest-text">Analytics</h1>
        <p className="font-body text-forest-muted">Watch your grove grow.</p>
      </header>

      {!mounted ? (
        <div className="h-64 animate-pulse rounded-xl bg-forest-surface" />
      ) : (
        <>
          <section>
            <h2 className="mb-3 font-display text-2xl text-forest-text">Insights</h2>
            <InsightCards />
          </section>

          <section>
            <DailyHeatmap />
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ProjectDonut />
            <WeeklyBarChart />
          </div>

          <section>
            <TimeOfDayChart />
          </section>
        </>
      )}
    </div>
  )
}
