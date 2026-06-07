'use client'

import { useRef } from 'react'

interface ColorPickerProps {
  value: string
  onChange: (colour: string) => void
  size?: number
}

/**
 * Hides the native <input type="color"> and shows a circular swatch button.
 * Clicking the swatch imperatively opens the native picker.
 */
export function ColorPicker({ value, onChange, size = 40 }: ColorPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="relative inline-flex items-center gap-3">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="rounded-full border-2 shadow-warm transition-transform hover:scale-105"
        style={{
          width: size,
          height: size,
          backgroundColor: value,
          borderColor: 'var(--forest-border)',
        }}
        aria-label="Choose colour"
      />
      <span className="tabular text-sm uppercase text-forest-muted">{value}</span>
      <input
        ref={inputRef}
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pointer-events-none absolute h-0 w-0 opacity-0"
        tabIndex={-1}
        aria-hidden
      />
    </div>
  )
}
