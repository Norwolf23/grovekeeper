import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Session } from '@/types'
import { format } from 'date-fns'
import { makeId, STORAGE_KEYS, downloadJson } from '@/lib/storage'

interface SessionState {
  sessions: Session[]
  addSession: (session: Omit<Session, 'id'>) => string
  deleteSession: (id: string) => void
  exportSessions: () => void
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      sessions: [],

      addSession: (session) => {
        const id = makeId()
        set((s) => ({ sessions: [...s.sessions, { ...session, id }] }))
        return id
      },

      deleteSession: (id) => {
        set((s) => ({ sessions: s.sessions.filter((x) => x.id !== id) }))
      },

      exportSessions: () => {
        const filename = `grovekeeper-export-${format(new Date(), 'yyyy-MM-dd')}.json`
        downloadJson(get().sessions, filename)
      },
    }),
    { name: STORAGE_KEYS.sessions },
  ),
)
