import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Preset } from '@/types'
import { makeId, STORAGE_KEYS } from '@/lib/storage'

interface PresetState {
  presets: Preset[]
  addPreset: (preset: Omit<Preset, 'id' | 'useCount'>) => string
  updatePreset: (id: string, updates: Partial<Preset>) => void
  deletePreset: (id: string) => void
  recordUsage: (id: string) => void
  getSuggestedPresets: (n: number) => Preset[]
}

export const usePresetStore = create<PresetState>()(
  persist(
    (set, get) => ({
      presets: [],

      addPreset: (preset) => {
        const id = makeId()
        set((s) => ({ presets: [...s.presets, { ...preset, id, useCount: 0 }] }))
        return id
      },

      updatePreset: (id, updates) => {
        set((s) => ({
          presets: s.presets.map((p) => (p.id === id ? { ...p, ...updates, id: p.id } : p)),
        }))
      },

      deletePreset: (id) => {
        set((s) => ({ presets: s.presets.filter((p) => p.id !== id) }))
      },

      recordUsage: (id) => {
        set((s) => ({
          presets: s.presets.map((p) =>
            p.id === id
              ? { ...p, useCount: p.useCount + 1, lastUsed: new Date().toISOString() }
              : p,
          ),
        }))
      },

      getSuggestedPresets: (n) => {
        return [...get().presets]
          .sort((a, b) => {
            const aLast = a.lastUsed ? new Date(a.lastUsed).getTime() : 0
            const bLast = b.lastUsed ? new Date(b.lastUsed).getTime() : 0
            if (bLast !== aLast) return bLast - aLast
            return b.useCount - a.useCount
          })
          .slice(0, n)
      },
    }),
    { name: STORAGE_KEYS.presets },
  ),
)
