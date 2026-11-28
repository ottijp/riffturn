import type { ProjectRecord } from '../../shared/project'
import { useEffect, useState } from 'react'
import { Dialog } from './Dialog'
import styles from './ProjectInfoDialog.module.css'
import { Button } from './Button'

type ProjectInfoDialogProps = {
  onClose: () => void
  onSaveDescription: (description: string) => void
  project: ProjectRecord | null
}

export function ProjectInfoDialog({ onClose, onSaveDescription, project }: ProjectInfoDialogProps) {
  const [description, setDescription] = useState('')
  useEffect(() => {
    if (project) setDescription(project.description)
  }, [project])
  if (!project) return null
  const updatedAt = new Date(project.updatedAt)
  const updatedAtLabel = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(updatedAt)

  return (
    <Dialog
      closeOnBackdrop={description === project.description}
      closeLabel="Close project information"
      onClose={onClose}
      size="wide"
      title={project.title}
    >
      <div className={styles.formItem}>
        <label className="eyebrow" htmlFor="project-description">
          DESCRIPTION
        </label>
        {project.isSample ? (
          <p>{project.description || 'No description.'}</p>
        ) : (
          <>
            <textarea
              id="project-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <Button
              disabled={description === project.description}
              onClick={() => onSaveDescription(description)}
            >
              Save description
            </Button>
          </>
        )}
      </div>
      <div className={styles.formItem}>
        <label className="eyebrow">FILE PATH</label>
        <code className={styles.path}>{project.sourcePath}</code>
      </div>
      <div className={styles.formItem}>
        <label className="eyebrow">LAST UPDATED</label>
        <time dateTime={updatedAt.toISOString()}>{updatedAtLabel}</time>
      </div>
    </Dialog>
  )
}
