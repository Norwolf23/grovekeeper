'use client'

import { useEffect, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useTimerStore } from '@/store/timerStore'
import { useProjectStore } from '@/store/projectStore'
import { useSessionStore } from '@/store/sessionStore'
import { usePresetStore } from '@/store/presetStore'
import { formatDuration } from '@/lib/formatters'
import type { ActiveTimer } from '@/types'

interface StopSessionModalProps {
  timer: ActiveTimer
  open: boolean
  onClose: () => void
}

export function StopSessionModal({ timer, open, onClose }: StopSessionModalProps) {
  const stopTimer = useTimerStore((s) => s.stopTimer)
  const getElapsedMs = useTimerStore((s) => s.getElapsedMs)
  const projects = useProjectStore((s) => s.projects)
  const presets = usePresetStore((s) => s.presets)
  const addSession = useSessionStore((s) => s.addSession)

  const project = projects.find((p) => p.id === timer.projectId)
  const preset = timer.presetId
    ? presets.find((p) => p.id === timer.presetId)
    : undefined

  // Freeze the duration at the moment the modal opens so it doesn't tick.
  const [frozenDuration, setFrozenDuration] = useState<number>(0)
  const [note, setNote] = useState<string>('')

  useEffect(() => {
    if (!open) return
    setFrozenDuration(getElapsedMs(timer, new Date()))
    setNote(preset?.note ?? '')
    // Only re-run when the modal transitions to open for this timer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, timer.id])

  const handleSave = () => {
    // Log the duration the user saw (frozen when they hit Stop), not a value
    // recomputed at Save time — otherwise the note-writing delay inflates it.
    const res = stopTimer(timer.id)
    const startTime = res?.startTime ?? timer.startTime
    const endTime = new Date(new Date(startTime).getTime() + frozenDuration).toISOString()
    addSession({
      projectId: timer.projectId,
      startTime,
      endTime,
      duration: frozenDuration,
      note: note.trim() || undefined,
    })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Log session">
      <div className="space-y-5 font-body">
        <div className="space-y-3 rounded-xl bg-forest-surface-2 px-4 py-4">
          <div className="flex items-center gap-2">
            <span
              className="h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: project?.colour ?? '#6b7d5e' }}
              aria-hidden
            />
            <span className="text-forest-text">
              {project?.name ?? 'Unknown project'}
            </span>
          </div>
          <div>
            <p className="text-sm uppercase tracking-wide text-forest-muted">
              Time logged
            </p>
            <p className="font-display text-3xl tabular text-forest-text">
              {formatDuration(frozenDuration)}
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="session-note"
            className="block text-sm text-forest-muted"
          >
            Field note (optional)
          </label>
          <textarea
            id="session-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="What did you work on?"
            className="w-full resize-none rounded-lg border border-forest-border bg-forest-surface px-3 py-2 font-body text-forest-text placeholder:text-forest-muted/70 focus:border-forest-green focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-3 pt-1">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Save session
          </Button>
        </div>
      </div>
    </Modal>
  )
}
