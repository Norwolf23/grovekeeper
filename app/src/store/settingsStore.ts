import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Settings } from '@/types'
import { STORAGE_KEYS } from '@/lib/storage'

interface SettingsState {
  settings: Settings
  updateSettings: (updates: Partial<Settings>) => void
}

export const DEFAULT_SETTINGS: Settings = {
  intervalBeepEnabled: true,
  intervalMinutes: 30,
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      updateSettings: (updates) => {
        set((s) => ({ settings: { ...s.settings, ...updates } }))
      },
    }),
    { name: STORAGE_KEYS.settings },
  ),
)
