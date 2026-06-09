// Interval bell — generated entirely with the Web Audio API. No audio files.

export function playBell(): void {
  if (typeof window === 'undefined') return

  const AudioCtx =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) return

  const ctx = new AudioCtx()

  const frequencies = [523.25, 659.25, 783.99] // C5, E5, G5 — gentle major chord

  frequencies.forEach((freq, i) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.type = 'sine'
    osc.frequency.value = freq

    const startTime = ctx.currentTime + i * 0.08 // slight stagger
    gain.gain.setValueAtTime(0, startTime)
    gain.gain.linearRampToValueAtTime(0.15, startTime + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 2.5)

    osc.start(startTime)
    osc.stop(startTime + 2.5)
  })

  // Release the context once the chime has rung out.
  window.setTimeout(() => {
    ctx.close().catch(() => {})
  }, 3000)
}

/**
 * One-shot "let me know" alert — deliberately distinct from the interval bell.
 * A short rising two-note triangle-wave nudge ("ti-da") instead of the bell's
 * sustained sine major chord, so the heads-up is unmistakable.
 */
export function playNotification(): void {
  if (typeof window === 'undefined') return

  const AudioCtx =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) return

  const ctx = new AudioCtx()

  const notes = [587.33, 880.0] // D5 → A5 — a clear ascending nudge

  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.type = 'triangle'
    osc.frequency.value = freq

    const startTime = ctx.currentTime + i * 0.16 // quick one-two
    gain.gain.setValueAtTime(0, startTime)
    gain.gain.linearRampToValueAtTime(0.18, startTime + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.45)

    osc.start(startTime)
    osc.stop(startTime + 0.45)
  })

  window.setTimeout(() => {
    ctx.close().catch(() => {})
  }, 1000)
}
