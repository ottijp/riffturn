import { Info, PanelLeftOpen } from 'lucide-react'
import styles from './AppHeader.module.css'
import { IconButton } from './Button'

type AppHeaderProps = {
  onOpenProjectDrawer: () => void
  onShowProjectInfo: () => void
  projectInfoAvailable: boolean
  title: string
}

export function AppHeader({
  onOpenProjectDrawer,
  onShowProjectInfo,
  projectInfoAvailable,
  title,
}: AppHeaderProps) {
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
    </header>
  )
}
