import styles from './AudioReloadPrompt.module.css'
import { Dialog, DialogActions, DialogActionsButton } from './Dialog'

type AudioReloadPromptProps = {
  isOpen: boolean
  onClose: () => void
  onSelectAudio: () => void
}

export function AudioReloadPrompt({ isOpen, onClose, onSelectAudio }: AudioReloadPromptProps) {
  if (!isOpen) return null

  return (
    <Dialog
      closeOnBackdrop
      closeLabel="Close audio reload prompt"
      onClose={onClose}
      title="Relink your audio file"
    >
      <p className={styles.description}>
        The saved audio file could not be found or opened. Select the file if it has been moved.
      </p>
      <DialogActions>
        <DialogActionsButton
         variant="primary"
         onClick={onSelectAudio}
        >
          Select audio file
        </DialogActionsButton>
        <DialogActionsButton
         variant="secondary"
         onClick={onClose}
        >
          Not now
        </DialogActionsButton>
      </DialogActions>
    </Dialog>
  )
}
