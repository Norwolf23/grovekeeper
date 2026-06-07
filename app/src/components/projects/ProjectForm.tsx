'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { ColorPicker } from '@/components/ui/ColorPicker'
import type { Project, GoalPeriod } from '@/types'

interface ProjectFormData {
  name: string
  colour: string
  description?: string
  goals: Project['goals']
}

interface ProjectFormProps {
  project?: Project
  onSubmit: (data: ProjectFormData) => void
  onCancel: () => void
}

const DEFAULT_COLOUR = '#2d6a4f'

const GOAL_FIELDS: { period: GoalPeriod; label: string }[] = [
  { period: 'daily', label: 'Daily goal (hours)' },
  { period: 'weekly', label: 'Weekly goal (hours)' },
  { period: 'monthly', label: 'Monthly goal (hours)' },
]

const inputClasses =
  'w-full rounded-lg border border-forest-border bg-forest-bg px-3 py-2 font-body text-forest-text placeholder:text-forest-muted focus:border-forest-green focus:outline-none'
const labelClasses = 'mb-1 block font-body text-sm text-forest-muted'

function goalToInputValue(hours: number | undefined): string {
  return hours === undefined ? '' : String(hours)
}

export function ProjectForm({ project, onSubmit, onCancel }: ProjectFormProps) {
  const [name, setName] = useState(project?.name ?? '')
  const [colour, setColour] = useState(project?.colour ?? DEFAULT_COLOUR)
  const [description, setDescription] = useState(project?.description ?? '')
  const [daily, setDaily] = useState(goalToInputValue(project?.goals.daily))
  const [weekly, setWeekly] = useState(goalToInputValue(project?.goals.weekly))
  const [monthly, setMonthly] = useState(goalToInputValue(project?.goals.monthly))

  const goalState: Record<GoalPeriod, { value: string; set: (v: string) => void }> = {
    daily: { value: daily, set: setDaily },
    weekly: { value: weekly, set: setWeekly },
    monthly: { value: monthly, set: setMonthly },
  }

  const trimmedName = name.trim()
  const canSave = trimmedName.length > 0

  function parseGoal(value: string): number | undefined {
    if (value.trim() === '') return undefined
    const n = Number(value)
    return Number.isFinite(n) && n > 0 ? n : undefined
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!canSave) return

    const goals: Project['goals'] = {}
    const d = parseGoal(daily)
    const w = parseGoal(weekly)
    const m = parseGoal(monthly)
    if (d !== undefined) goals.daily = d
    if (w !== undefined) goals.weekly = w
    if (m !== undefined) goals.monthly = m

    onSubmit({
      name: trimmedName,
      colour,
      description: description.trim() || undefined,
      goals,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="project-name" className={labelClasses}>
          Name
        </label>
        <input
          id="project-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="e.g. Watercolour studies"
          className={inputClasses}
        />
      </div>

      <div>
        <span className={labelClasses}>Colour</span>
        <ColorPicker value={colour} onChange={setColour} />
      </div>

      <div>
        <label htmlFor="project-description" className={labelClasses}>
          Description
        </label>
        <textarea
          id="project-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="A short note about this project (optional)"
          className={`${inputClasses} resize-none`}
        />
      </div>

      <fieldset className="space-y-3">
        <legend className={labelClasses}>Goals (optional)</legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {GOAL_FIELDS.map(({ period, label }) => (
            <div key={period}>
              <label htmlFor={`goal-${period}`} className={labelClasses}>
                {label}
              </label>
              <input
                id={`goal-${period}`}
                type="number"
                min={0}
                step="0.25"
                inputMode="decimal"
                value={goalState[period].value}
                onChange={(e) => goalState[period].set(e.target.value)}
                placeholder="0"
                className={`${inputClasses} tabular`}
              />
            </div>
          ))}
        </div>
      </fieldset>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={!canSave}>
          Save
        </Button>
      </div>
    </form>
  )
}
