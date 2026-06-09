'use client'

import { useState } from 'react'
import { Bell, Download, Trash2, Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useMounted } from '@/hooks/useMounted'
import { useSettingsStore } from '@/store/settingsStore'
import { useSessionStore } from '@/store/sessionStore'
import { playBell } from '@/lib/audio'
import { clearAllData } from '@/lib/storage'

const PRESET_INTERVALS = [10, 15, 20, 30, 45, 60]
const CUSTOM = -1

export default function SettingsPage() {
  const mounted = useMounted()
  const settings = useSettingsStore((s) => s.settings)
  const updateSettings = useSettingsStore((s) => s.updateSettings)
  const exportSessions = useSessionStore((s) => s.exportSessions)

  const [clearOpen, setClearOpen] = useState(false)

  const isCustom = settings.intervalMinutes === CUSTOM

  if (!mounted) {
    return <div className="h-64 animate-pulse rounded-xl bg-forest-surface" />
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-4xl text-forest-text">Settings</h1>
        <p className="font-body text-forest-muted">Tune how your grove keeps time.</p>
      </header>

      {/* Interval Beep */}
      <section className="rounded-xl bg-forest-surface p-6 shadow-warm">
        <div className="mb-4 flex items-center gap-2">
          <Bell className="text-forest-green" size={22} />
          <h2 className="font-display text-2xl text-forest-text">Interval Beep</h2>
        </div>

        <label className="mb-5 flex cursor-pointer items-center justify-between">
          <span className="font-body text-forest-text">Enable interval beep</span>
          <button
            type="button"
            role="switch"
            aria-checked={settings.intervalBeepEnabled}
            onClick={() => updateSettings({ intervalBeepEnabled: !settings.intervalBeepEnabled })}
            className={`relative h-7 w-12 rounded-full transition-colors ${
              settings.intervalBeepEnabled ? 'bg-forest-green' : 'bg-forest-surface-2'
            }`}
          >
            <span
              className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-forest-bg shadow-warm transition-transform ${
                settings.intervalBeepEnabled ? '-translate-y-6' : 'translate-y-0'
              }`}
            />
          </button>
        </label>

        <p className="mb-2 font-body text-sm text-forest-muted">Beep every…</p>
        <div className="mb-4 flex flex-wrap gap-2">
          {PRESET_INTERVALS.map((min) => (
            <button
              key={min}
              onClick={() => updateSettings({ intervalMinutes: min })}
              className={`rounded-lg border px-3 py-1.5 font-body text-sm transition-colors ${
                settings.intervalMinutes === min
                  ? 'border-transparent bg-forest-green-deep text-white'
                  : 'border-forest-border bg-forest-bg text-forest-text hover:bg-forest-surface-2'
              }`}
            >
              {min} min
            </button>
          ))}
          <button
            onClick={() =>
              updateSettings({ intervalMinutes: CUSTOM, customIntervalMinutes: settings.customIntervalMinutes ?? 25 })
            }
            className={`rounded-lg border px-3 py-1.5 font-body text-sm transition-colors ${
              isCustom
                ? 'border-transparent bg-forest-green-deep text-white'
                : 'border-forest-border bg-forest-bg text-forest-text hover:bg-forest-surface-2'
            }`}
          >
            Custom
          </button>
        </div>

        {isCustom && (
          <div className="mb-4 flex items-center gap-2">
            <input
              type="number"
              min={1}
              value={settings.customIntervalMinutes ?? 25}
              onChange={(e) =>
                updateSettings({ customIntervalMinutes: Math.max(1, Number(e.target.value) || 1) })
              }
              className="w-24 rounded-lg border border-forest-border bg-forest-bg px-3 py-2 text-forest-text"
            />
            <span className="font-body text-forest-muted">minutes</span>
          </div>
        )}

        <Button variant="ghost" size="sm" onClick={() => playBell()}>
          <Volume2 size={16} /> Test Bell
        </Button>
      </section>

      {/* Data */}
      <section className="rounded-xl bg-forest-surface p-6 shadow-warm">
        <h2 className="mb-4 font-display text-2xl text-forest-text">Data</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => exportSessions()}>
            <Download size={18} /> Export All Sessions
          </Button>
          <Button variant="danger" onClick={() => setClearOpen(true)}>
            <Trash2 size={18} /> Clear All Data
          </Button>
        </div>
        <p className="mt-3 font-body text-sm text-forest-muted">
          All data lives in your browser. Export downloads a JSON backup; clearing wipes everything.
        </p>
      </section>

      <Modal open={clearOpen} onClose={() => setClearOpen(false)} title="Clear all data?">
        <p className="font-body text-forest-text">
          This permanently deletes every project, session, preset, active timer, and setting from
          this browser. This cannot be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setClearOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              clearAllData()
              window.location.reload()
            }}
          >
            Yes, clear everything
          </Button>
        </div>
      </Modal>
    </div>
  )
}
