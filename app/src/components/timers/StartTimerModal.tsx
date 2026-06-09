'use client'

import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useTimerStore } from '@/store/timerStore'
import { useProjectStore } from '@/store/projectStore'
import { usePresetStore } from '@/store/presetStore'
import type { ChangeEvent } from 'react'

interface StartTimerModalProps {
  open: boolean
  onClose: () => void
}

type TimerType = 'stopwatch' | 'countdown'

interface QuickPreset {
  label: string
  ms: number
}

const QUICK_PRESETS: QuickPreset[] = [
  { label: '25 min', ms: 25 * 60_000 },
  { label: '45 min', ms: 45 * 60_000 },
  { label: '1 h', ms: 60 * 60_000 },
  { label: '2 h', ms: 120 * 60_000 },
]

export function StartTimerModal({ open, onClose }: StartTimerModalProps) {
  const projects = useProjectStore((s) => s.projects)
  const startStopwatch = useTimerStore((s) => s.startStopwatch)
  const startCountdown = useTimerStore((s) => s.startCountdown)
  const addPreset = usePresetStore((s) => s.addPreset)

  const [projectId, setProjectId] = useState<string>('')
  const [timerType, setTimerType] = useState<TimerType>('stopwatch')
  const [hours, setHours] = useState<number>(0)
  const [minutes, setMinutes] = useState<number>(25)
  const [savePreset, setSavePreset] = useState<boolean>(false)
  const [presetName, setPresetName] = useState<string>('')
  const [notifyEnabled, setNotifyEnabled] = useState<boolean>(false)
  const [notifyMinutes, setNotifyMinutes] = useState<number>(25)

  const hasProjects = projects.length > 0
  const effectiveProjectId = projectId || projects[0]?.id || ''
  const targetMs = hours * 3_600_000 + minutes * 60_000
  const notifyAtMs =
    notifyEnabled && notifyMinutes > 0 ? notifyMinutes * 60_000 : undefined

  const reset = () => {
    setProjectId('')
    setTimerType('stopwatch')
    setHours(0)
    setMinutes(25)
    setSavePreset(false)
    setPresetName('')
    setNotifyEnabled(false)
    setNotifyMinutes(25)
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  const canStart =
    hasProjects &&
    !!effectiveProjectId &&
    (timerType === 'stopwatch' || targetMs > 0)

  const handleStart = () => {
    if (!canStart) return

    if (timerType === 'stopwatch') {
      startStopwatch(effectiveProjectId, undefined, notifyAtMs)
    } else {
      startCountdown(effectiveProjectId, targetMs, undefined, notifyAtMs)
    }

    if (savePreset && presetName.trim()) {
      addPreset({ name: presetName.trim(), projectId: effectiveProjectId })
    }

    handleClose()
  }

  const setQuick = (ms: number) => {
    setHours(Math.floor(ms / 3_600_000))
    setMinutes(Math.floor((ms % 3_600_000) / 60_000))
  }

  const onHoursChange = (e: ChangeEvent<HTMLInputElement>) => {
    const v = Number.parseInt(e.target.value, 10)
    setHours(Number.isNaN(v) ? 0 : Math.max(0, Math.min(23, v)))
  }

  const onMinutesChange = (e: ChangeEvent<HTMLInputElement>) => {
    const v = Number.parseInt(e.target.value, 10)
    setMinutes(Number.isNaN(v) ? 0 : Math.max(0, Math.min(59, v)))
  }

  const selectedProject = projects.find((p) => p.id === effectiveProjectId)

  return (
    <Modal open={open} onClose={handleClose} title="Start a session">
      <div className="space-y-6 font-body">
        {!hasProjects ? (
          <p className="rounded-xl bg-forest-surface-2 px-4 py-5 text-center text-forest-muted">
            Create a project first to begin tracking time.
          </p>
        ) : (
          <>
            <div className="space-y-1.5">
              <label
                htmlFor="project-select"
                className="block text-sm text-forest-muted"
              >
                Project
              </label>
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: selectedProject?.colour ?? '#6b7d5e' }}
                  aria-hidden
                />
                <select
                  id="project-select"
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
              <span className="block text-sm text-forest-muted">Mode</span>
              <div className="flex gap-3">
                <Button
                  variant={timerType === 'stopwatch' ? 'primary' : 'ghost'}
                  size="sm"
                  className="flex-1"
                  onClick={() => setTimerType('stopwatch')}
                >
                  Stopwatch
                </Button>
                <Button
                  variant={timerType === 'countdown' ? 'primary' : 'ghost'}
                  size="sm"
                  className="flex-1"
                  onClick={() => setTimerType('countdown')}
                >
                  Countdown
                </Button>
              </div>
            </div>

            {timerType === 'countdown' && (
              <div className="space-y-3">
                <span className="block text-sm text-forest-muted">Duration</span>
                <div className="flex flex-wrap gap-2">
                  {QUICK_PRESETS.map((q) => {
                    const active = q.ms === targetMs
                    return (
                      <Button
                        key={q.label}
                        variant={active ? 'secondary' : 'ghost'}
                        size="sm"
                        onClick={() => setQuick(q.ms)}
                      >
                        {q.label}
                      </Button>
                    )
                  })}
                </div>
                <div className="flex items-end gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="dur-hours"
                      className="block text-xs text-forest-muted"
                    >
                      Hours
                    </label>
                    <input
                      id="dur-hours"
                      type="number"
                      min={0}
                      max={23}
                      value={hours}
                      onChange={onHoursChange}
                      className="w-20 rounded-lg border border-forest-border bg-forest-surface px-3 py-2 font-body tabular text-forest-text focus:border-forest-green focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="dur-minutes"
                      className="block text-xs text-forest-muted"
                    >
                      Minutes
                    </label>
                    <input
                      id="dur-minutes"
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
            )}

            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm text-forest-text">
                <input
                  type="checkbox"
                  checked={savePreset}
                  onChange={(e) => setSavePreset(e.target.checked)}
                  className="h-4 w-4 rounded border-forest-border accent-forest-green-deep"
                />
                Save as preset
              </label>
              {savePreset && (
                <input
                  type="text"
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                  placeholder="Preset name"
                  className="w-full rounded-lg border border-forest-border bg-forest-surface px-3 py-2 font-body text-forest-text placeholder:text-forest-muted/70 focus:border-forest-green focus:outline-none"
                />
              )}
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm text-forest-text">
                <input
                  type="checkbox"
                  checked={notifyEnabled}
                  onChange={(e) => setNotifyEnabled(e.target.checked)}
                  className="h-4 w-4 rounded border-forest-border accent-forest-green-deep"
                />
                Let me know once at a mark
              </label>
              {notifyEnabled && (
                <div className="flex items-center gap-2">
                  <input
                    id="notify-minutes"
                    type="number"
                    min={1}
                    value={notifyMinutes}
                    onChange={(e) => {
                      const v = Number.parseInt(e.target.value, 10)
                      setNotifyMinutes(Number.isNaN(v) ? 0 : Math.max(0, v))
                    }}
                    className="w-20 rounded-lg border border-forest-border bg-forest-surface px-3 py-2 font-body tabular text-forest-text focus:border-forest-green focus:outline-none"
                  />
                  <span className="text-sm text-forest-muted">
                    minutes in — a single distinct chime.
                  </span>
                </div>
              )}
            </div>
          </>
        )}

        <div className="flex justify-end gap-3 pt-1">
          <Button variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleStart} disabled={!canStart}>
            Start
          </Button>
        </div>
      </div>
    </Modal>
  )
}
