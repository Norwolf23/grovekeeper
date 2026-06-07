import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Project } from '@/types'
import { makeId, STORAGE_KEYS } from '@/lib/storage'

interface ProjectState {
  projects: Project[]
  addProject: (project: Omit<Project, 'id' | 'createdAt' | 'order'>) => string
  updateProject: (id: string, updates: Partial<Project>) => void
  deleteProject: (id: string) => void
  reorderProjects: (orderedIds: string[]) => void
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      projects: [],

      addProject: (project) => {
        const id = makeId()
        const order = get().projects.length
        const newProject: Project = {
          ...project,
          id,
          createdAt: new Date().toISOString(),
          order,
        }
        set((s) => ({ projects: [...s.projects, newProject] }))
        return id
      },

      updateProject: (id, updates) => {
        set((s) => ({
          projects: s.projects.map((p) => (p.id === id ? { ...p, ...updates, id: p.id } : p)),
        }))
      },

      deleteProject: (id) => {
        set((s) => ({ projects: s.projects.filter((p) => p.id !== id) }))
      },

      reorderProjects: (orderedIds) => {
        set((s) => ({
          projects: s.projects
            .map((p) => {
              const idx = orderedIds.indexOf(p.id)
              return { ...p, order: idx === -1 ? p.order : idx }
            })
            .sort((a, b) => a.order - b.order),
        }))
      },
    }),
    { name: STORAGE_KEYS.projects },
  ),
)
