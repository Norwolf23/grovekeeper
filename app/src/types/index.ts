export interface Project {
  id: string
  name: string
  colour: string          // hex colour chosen by user
  description?: string
  goals: {
    daily?: number        // target hours per day
    weekly?: number       // target hours per week
    monthly?: number      // target hours per month
  }
  createdAt: string       // ISO string
  order: number           // for manual sorting
}

export interface Session {
  id: string
  projectId: string
  startTime: string       // ISO string — actual wall-clock start
  endTime: string         // ISO string
  duration: number        // milliseconds
  note?: string
}

export interface ActiveTimer {
  id: string
  projectId: string
  type: 'stopwatch' | 'countdown'
  startTime: string       // ISO string — used to recalculate on reload
  targetDuration?: number // ms — for countdown timers only
  isPaused: boolean
  pausedAt?: string       // ISO string
  accumulatedMs: number   // ms accumulated before last pause
  presetId?: string
  notifyAtMs?: number     // one-shot "let me know" mark — elapsed ms at which to chime once
}

export interface Preset {
  id: string
  name: string
  projectId: string
  note?: string           // default note to prefill on stop
  lastUsed?: string       // ISO string
  useCount: number
}

export interface Settings {
  intervalBeepEnabled: boolean
  intervalMinutes: number   // 10 | 15 | 20 | 30 | 45 | 60 | custom
  customIntervalMinutes?: number
}

export type GoalPeriod = 'daily' | 'weekly' | 'monthly'
export type TimeRange = 'day' | 'week' | 'month' | 'all'
