import type { ProjectRecord } from '../../shared/project'
import { useEffect, useId, useState, type FormEvent } from 'react'
import { Dialog, DialogActions, DialogActionsButton } from './Dialog'
import styles from './ProjectInfoDialog.module.css'

type ProjectInfoDialogProps = {
  onClose: () => void
  onSave: (title: string, description: string) => Promise<void>
  project: ProjectRecord | null
}

export function ProjectInfoDialog({ onClose, onSave, project }: ProjectInfoDialogProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const formId = useId()
  useEffect(() => {
    if (project) {
      setTitle(project.title)
      setDescription(project.description)
      setError('')
    }
  }, [project])
  if (!project) return null
  const changed = title !== project.title || description !== project.description
  const updatedAt = new Date(project.updatedAt)
  const updatedAtLabel = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(updatedAt)
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim() || !changed || saving) return
    setSaving(true)
    setError('')
    try {
      await onSave(title.trim(), description)
      onClose()
    } catch {
      setError('Could not save project information.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      closeOnBackdrop={!changed && !saving}
      closeLabel="Close project information"
      onClose={() => {
        if (!saving) onClose()
      }}
      size="wide"
      title="Project information"
    >
      <form id={formId} className={styles.form} onSubmit={(event) => void submit(event)}>
        <div className={styles.formItem}>
          <label className="eyebrow" htmlFor="project-title">
            PROJECT NAME
          </label>
          <input
            id="project-title"
            value={title}
            disabled={saving}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>
        <div className={styles.formItem}>
          <label className="eyebrow" htmlFor={project.isSample ? undefined : 'project-description'}>
            DESCRIPTION
          </label>
          {project.isSample ? (
            <p>{project.description || 'No description.'}</p>
          ) : (
            <textarea
              id="project-description"
              value={description}
              disabled={saving}
              onChange={(event) => setDescription(event.target.value)}
            />
          )}
        </div>
        <div className={styles.formItem}>
          <span className="eyebrow">FILE PATH</span>
          <code className={styles.path}>{project.sourcePath}</code>
        </div>
        <div className={styles.formItem}>
          <span className="eyebrow">LAST UPDATED</span>
          <time dateTime={updatedAt.toISOString()}>{updatedAtLabel}</time>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </form>
      <DialogActions>
        <DialogActionsButton
          form={formId}
          type="submit"
          variant="primary"
          disabled={!changed || !title.trim() || saving}
          loading={saving}
        >
          Save
        </DialogActionsButton>
      </DialogActions>
    </Dialog>
  )
}
