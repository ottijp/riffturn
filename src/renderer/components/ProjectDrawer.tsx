import { Info, Music, Plus, Trash2, X } from 'lucide-react'
import { useId, useLayoutEffect, useState } from 'react'
import type { ProjectSummary } from '../../shared/project'
import { formatDuration } from '../lib/format'
import styles from './ProjectDrawer.module.css'
import { Button, IconButton } from './Button'
import { Modal } from './Modal'

type ProjectDrawerProps = {
  currentProjectId: string | null
  isOpen: boolean
  onAddAudio: () => void
  onAddSamples: () => void
  onClose: () => void
  onRemoveProject: (project: ProjectSummary) => void
  onSelectProject: (project: ProjectSummary) => void
  onShowProjectInfo: (project: ProjectSummary) => void
  projects: ProjectSummary[]
}

export function ProjectDrawer({
  currentProjectId,
  isOpen,
  onAddAudio,
  onAddSamples,
  onClose,
  onRemoveProject,
  onSelectProject,
  onShowProjectInfo,
  projects,
}: ProjectDrawerProps) {
  const titleId = useId()
  const [present, setPresent] = useState(isOpen)

  useLayoutEffect(() => {
    if (isOpen) setPresent(true)
  }, [isOpen])

  if (!present) return null

  return (
    <Modal
      className={`${styles.drawer} ${isOpen ? '' : styles.closing}`}
      closeOnBackdrop
      labelledBy={titleId}
      onClose={onClose}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget && !isOpen) setPresent(false)
      }}
    >
      <div className={styles.heading}>
        <h2 id={titleId}>Projects</h2>
        <IconButton aria-label="Close projects" variant="ghost" onClick={onClose}>
          <X />
        </IconButton>
      </div>
      <div className={styles.actions}>
        <Button className={styles.addAudioButton} onClick={onAddAudio}>
          Add audio
        </Button>
        <Button className={styles.addAudioButton} onClick={onAddSamples}>
          Add sample projects
        </Button>
      </div>
      <div className={styles.projects}>
        {projects.map((project) => (
          <div key={project.projectId} className={styles.projectRow}>
            <Button
              className={`${project.projectId === currentProjectId ? styles.currentProject : ''}`}
              variant="ghost"
              active={project.projectId === currentProjectId}
              onClick={() => onSelectProject(project)}
            >
              <div className={styles.projectContent}>
                <span
                  className={`${styles.projectGlyph} ${project.isSample ? styles.sampleProjectGlyph : ''}`}
                >
                  <Music />
                </span>
                <span className={styles.projectInfo}>
                  <strong>{project.title}</strong>
                  <small className={styles.projectMeta}>
                    {formatDuration(project.duration)} ·{' '}
                    {project.isSample ? 'Sample audio' : 'Local audio'}
                  </small>
                </span>
              </div>
            </Button>
            <IconButton
              className={styles.projectInfoButton}
              aria-label={`Show information for ${project.title}`}
              title={`Show information for ${project.title}`}
              variant="secondary"
              onClick={() => onShowProjectInfo(project)}
            >
              <Info />
            </IconButton>
            <IconButton
              className={styles.deleteProjectButton}
              aria-label={`Delete ${project.title}`}
              title={`Delete ${project.title}`}
              variant="danger"
              onClick={() => onRemoveProject(project)}
            >
              <Trash2 />
            </IconButton>
          </div>
        ))}
      </div>
    </Modal>
  )
}
