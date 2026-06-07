'use client'

import type { ComponentType } from 'react'
import { Sparkles, Clock, Moon, TrendingUp, Flame, Target } from 'lucide-react'
import { useAnalytics } from '@/hooks/useAnalytics'

interface IconProps {
  className?: string
}

const ICONS: ComponentType<IconProps>[] = [Sparkles, Clock, Moon, TrendingUp, Flame, Target]

export function InsightCards() {
  const { insights } = useAnalytics()

  const isYoungGrove =
    insights.length === 1 && insights[0].startsWith('Your grove is still young')

  if (isYoungGrove) {
    return (
      <div className="bg-forest-surface rounded-xl shadow-warm p-6">
        <p className="text-center font-body italic text-forest-muted">{insights[0]}</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {insights.map((insight, i) => {
        const Icon = ICONS[i % ICONS.length]
        const dashIndex = insight.indexOf('—')
        const lead = dashIndex > -1 ? insight.slice(0, dashIndex).trim() : null
        const rest = dashIndex > -1 ? insight.slice(dashIndex + 1).trim() : insight

        return (
          <div
            key={i}
            className="bg-forest-surface rounded-xl shadow-warm p-4 flex gap-3 items-start"
          >
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-forest-green" />
            <p className="font-body text-sm text-forest-text">
              {lead && <span className="font-display font-semibold">{lead} — </span>}
              {rest}
            </p>
          </div>
        )
      })}
    </div>
  )
}
