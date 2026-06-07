'use client'

import { useMemo } from 'react'
import { usePresetStore } from '@/store/presetStore'

export function usePresets() {
  const presets = usePresetStore((s) => s.presets)
  const addPreset = usePresetStore((s) => s.addPreset)
  const updatePreset = usePresetStore((s) => s.updatePreset)
  const deletePreset = usePresetStore((s) => s.deletePreset)
  const recordUsage = usePresetStore((s) => s.recordUsage)

  // Top 3 by lastUsed desc, then useCount desc.
  const suggestedPresets = useMemo(() => {
    return [...presets]
      .sort((a, b) => {
        const aLast = a.lastUsed ? new Date(a.lastUsed).getTime() : 0
        const bLast = b.lastUsed ? new Date(b.lastUsed).getTime() : 0
        if (bLast !== aLast) return bLast - aLast
        return b.useCount - a.useCount
      })
      .slice(0, 3)
  }, [presets])

  return { presets, suggestedPresets, addPreset, updatePreset, deletePreset, recordUsage }
}
