'use client'

import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useProjectStore } from '@/store/projectStore'
import { useSessionStore } from '@/store/sessionStore'
import type { ChangeEvent } from 'react'

interface LogTimeModalProps {
  open: boolean
  onClose: () => void
}

/** Local YYYY-MM-DD for an `<input type="date">`, defaulting to today. */
function todayStr(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/**
 * Manual after-the-fact time entry: a duration logged against a project on a
 * chosen day, with a required description. Anchored at local noon so the entry
 * lands on the intended day regardless of timezone.
 */
export function LogTimeModal({ open, onClose }: LogTimeModalProps) {
  const projects = useProjectStore((s) => s.projects)
  const addSession = useSessionStore((s) => s.addSession)

  const [projectId, setProjectId] = useState<string>('')
  const [date, setDate] = useState<string>(todayStr())
  const [hours, setHours] = useState<number>(0)
  const [minutes, setMinutes] = useState<number>(30)
  const [description, setDescription] = useState<string>('')

  const hasProjects = projects.length > 0
  const effectiveProjectId = projectId || projects[0]?.id || ''
  const durationMs = hours * 3_600_000 + minutes * 60_000
  const selectedProject = projects.find((p) => p.id === effectiveProjectId)

  const reset = () => {
    setProjectId('')
    setDate(todayStr())
    setHours(0)
    setMinutes(30)
    setDescription('')
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  const canLog =
    hasProjects &&
    !!effectiveProjectId &&
    !!date &&
    durationMs > 0 &&
    description.trim().length > 0

  const handleLog = () => {
    if (!canLog) return

    const start = new Date(`${date}T12:00:00`)
    const end = new Date(start.getTime() + durationMs)

    addSession({
      projectId: effectiveProjectId,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      duration: durationMs,
      note: description.trim(),
    })

    handleClose()
  }

  const onHoursChange = (e: ChangeEvent<HTMLInputElement>) => {
    const v = Number.parseInt(e.target.value, 10)
    setHours(Number.isNaN(v) ? 0 : Math.max(0, Math.min(23, v)))
  }

  const onMinutesChange = (e: ChangeEvent<HTMLInputElement>) => {
    const v = Number.parseInt(e.target.value, 10)
    setMinutes(Number.isNaN(v) ? 0 : Math.max(0, Math.min(59, v)))
  }

  return (
    <Modal open={open} onClose={handleClose} title="Log time">
      <div className="space-y-6 font-body">
        {!hasProjects ? (
          <p className="rounded-xl bg-forest-surface-2 px-4 py-5 text-center text-forest-muted">
            Create a project first to log time against it.
          </p>
        ) : (
          <>
            <div className="space-y-1.5">
              <label htmlFor="log-project" className="block text-sm text-forest-muted">
                Project
              </label>
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: selectedProject?.colour ?? '#6b7d5e' }}
                  aria-hidden
                />
                <select
                  id="log-project"
                  value={effectiveProjectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full rounded-lg border border-forest-border bg-forest-surface px-3 py-2 font-body text-forest-text focus:border-forest-green focus:outline-none"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="log-date" className="block text-sm text-forest-muted">
                Date
              </label>
              <input
                id="log-date"
                type="date"
                value={date}
                max={todayStr()}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-forest-border bg-forest-surface px-3 py-2 font-body text-forest-text focus:border-forest-green focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-sm text-forest-muted">Duration</span>
              <div className="flex items-end gap-3">
                <div className="space-y-1">
                  <label htmlFor="log-hours" className="block text-xs text-forest-muted">
                    Hours
                  </label>
                  <input
                    id="log-hours"
                    type="number"
                    min={0}
                    max={23}
                    value={hours}
                    onChange={onHoursChange}
                    className="w-20 rounded-lg border border-forest-border bg-forest-surface px-3 py-2 font-body tabular text-forest-text focus:border-forest-green focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="log-minutes" className="block text-xs text-forest-muted">
                    Minutes
                  </label>
                  <input
                    id="log-minutes"
                    type="number"
                    min={0}
                    max={59}
                    value={minutes}
                    onChange={onMinutesChange}
                    className="w-20 rounded-lg border border-forest-border bg-forest-surface px-3 py-2 font-body tabular text-forest-text focus:border-forest-green focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="log-desc" className="block text-sm text-forest-muted">
                Description
              </label>
              <textarea
                id="log-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What did you work on?"
                rows={3}
                className="w-full resize-none rounded-lg border border-forest-border bg-forest-surface px-3 py-2 font-body text-forest-text placeholder:text-forest-muted/70 focus:border-forest-green focus:outline-none"
              />
            </div>
          </>
        )}

        <div className="flex justify-end gap-3 pt-1">
          <Button variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleLog} disabled={!canLog}>
            Log time
          </Button>
        </div>
      </div>
    </Modal>
  )
}
