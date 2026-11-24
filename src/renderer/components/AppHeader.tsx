import { Info, PanelLeftOpen, Pencil } from 'lucide-react'
import { useState } from 'react'
import styles from './AppHeader.module.css'
import { IconButton } from './Button'
import { RenameDialog } from './RenameDialog'

type AppHeaderProps = {
  onOpenProjectDrawer: () => void
  onShowProjectInfo: () => void
  onTitleChange: (title: string) => void
  projectInfoAvailable: boolean
  title: string
}

export function AppHeader({
  onOpenProjectDrawer,
  onShowProjectInfo,
  onTitleChange,
  projectInfoAvailable,
  title,
}: AppHeaderProps) {
  const [renaming, setRenaming] = useState(false)

  return (
    <header className={styles.header}>
      <div className={styles.headerActions}>
        <IconButton
          aria-label="Open projects"
          title="Open projects"
          size="lg"
          variant="ghost"
          onClick={onOpenProjectDrawer}
        >
          <PanelLeftOpen />
        </IconButton>
      </div>
      <div className={styles.titleActions}>
        <h1 className={styles.title}>{title}</h1>
        <IconButton
          aria-label="Edit Project name"
          title="Edit Project name"
          variant="secondary"
          onClick={() => setRenaming(true)}
        >
          <Pencil />
        </IconButton>
        <IconButton
          className={styles.projectInfoButton}
          aria-label="Show project information"
          title="Show project information"
          disabled={!projectInfoAvailable}
          variant="secondary"
          onClick={onShowProjectInfo}
        >
          <Info />
        </IconButton>
      </div>
      {renaming && (
        <RenameDialog
          label="Project name"
          value={title}
          onClose={() => setRenaming(false)}
          onSave={onTitleChange}
        />
      )}
    </header>
  )
}
