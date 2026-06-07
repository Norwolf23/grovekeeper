'use client'

import { useState } from 'react'
import { Plus, FolderTree } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { ProjectCard } from '@/components/projects/ProjectCard'
import { ProjectForm } from '@/components/projects/ProjectForm'
import { useMounted } from '@/hooks/useMounted'
import { useProjectStore } from '@/store/projectStore'
import type { Project } from '@/types'

export default function ProjectsPage() {
  const mounted = useMounted()
  const projects = useProjectStore((s) => s.projects)
  const addProject = useProjectStore((s) => s.addProject)
  const updateProject = useProjectStore((s) => s.updateProject)
  const deleteProject = useProjectStore((s) => s.deleteProject)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Project | undefined>(undefined)
  const [deleting, setDeleting] = useState<Project | undefined>(undefined)

  const openCreate = () => {
    setEditing(undefined)
    setFormOpen(true)
  }
  const openEdit = (project: Project) => {
    setEditing(project)
    setFormOpen(true)
  }

  const handleSubmit = (data: {
    name: string
    colour: string
    description?: string
    goals: Project['goals']
  }) => {
    if (editing) updateProject(editing.id, data)
    else addProject(data)
    setFormOpen(false)
    setEditing(undefined)
  }

  const sorted = [...projects].sort((a, b) => a.order - b.order)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl text-forest-text">Projects</h1>
          <p className="font-body text-forest-muted">The plots you tend.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={18} /> New Project
        </Button>
      </header>

      {!mounted ? (
        <div className="h-40 animate-pulse rounded-xl bg-forest-surface" />
      ) : sorted.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-forest-border bg-forest-surface/50 px-4 py-16 text-center">
          <FolderTree className="text-forest-green-light" size={40} />
          <p className="font-display text-xl text-forest-text">No projects yet.</p>
          <p className="font-body text-forest-muted">Plant your first project to start tracking.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {sorted.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onEdit={openEdit}
              onDelete={setDeleting}
            />
          ))}
        </div>
      )}

      {/* Create / Edit modal */}
      <Modal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditing(undefined)
        }}
        title={editing ? 'Edit project' : 'New project'}
      >
        <ProjectForm
          project={editing}
          onSubmit={handleSubmit}
          onCancel={() => {
            setFormOpen(false)
            setEditing(undefined)
          }}
        />
      </Modal>

      {/* Delete confirmation */}
      <Modal open={!!deleting} onClose={() => setDeleting(undefined)} title="Delete project?">
        <p className="font-body text-forest-text">
          Delete <strong>{deleting?.name}</strong>? Logged sessions will be kept but orphaned
          (they&apos;ll no longer be tied to a project).
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleting(undefined)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (deleting) deleteProject(deleting.id)
              setDeleting(undefined)
            }}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  )
}
