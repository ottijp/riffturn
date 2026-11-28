import { Dialog, DialogActions, DialogActionsButton } from './Dialog'

type AudioReloadPromptProps = {
  isOpen: boolean
  error: string
  onClose: () => void
  onSelectAudio: () => void
}

export function AudioReloadPrompt({
  isOpen,
  error,
  onClose,
  onSelectAudio,
}: AudioReloadPromptProps) {
  if (!isOpen) return null

  return (
    <Dialog
      closeOnBackdrop
      closeLabel="Close audio reload prompt"
      onClose={onClose}
      title="Relink your audio file"
    >
      <p>
        The saved audio file could not be found or opened. Select the file if it has been moved.
      </p>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <DialogActions>
        <DialogActionsButton variant="primary" onClick={onSelectAudio}>
          Select audio file
        </DialogActionsButton>
        <DialogActionsButton variant="secondary" onClick={onClose}>
          Not now
        </DialogActionsButton>
      </DialogActions>
    </Dialog>
  )
}
