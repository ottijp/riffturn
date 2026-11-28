import { useRef, useState, type FormEvent } from 'react'
import { Dialog, DialogActions, DialogActionsButton } from './Dialog'
import styles from './SaveLoopPresetDialog.module.css'

type SaveLoopPresetDialogProps = {
  onClose: () => void
  onSave: (name: string, overwrite: boolean) => Promise<void>
  existingNames: string[]
}

export function SaveLoopPresetDialog({
  onClose,
  onSave,
  existingNames,
}: SaveLoopPresetDialogProps) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const nextName = name.trim()
    if (!nextName) {
      setError('Enter a name for this loop setting.')
      return
    }
    const overwrite = existingNames.includes(nextName)
    if (overwrite && !window.confirm(`Replace “${nextName}”?`)) return
    setSaving(true)
    setError('')
    try {
      await onSave(nextName, overwrite)
      onClose()
    } catch {
      setError('Could not save this loop setting.')
      setSaving(false)
    }
  }

  return (
    <Dialog
      closeOnBackdrop
      closeLabel="Close loop settings dialog"
      title="Save loop setting"
      initialFocusRef={inputRef}
      onClose={onClose}
    >
      <form className={styles.form} onSubmit={(event) => void submit(event)}>
        <label>
          <div className="eyebrow">Name</div>
          <input
            ref={inputRef}
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        {error && <p className={styles.error}>{error}</p>}
        <DialogActions>
          <DialogActionsButton variant="secondary" onClick={onClose}>
            Cancel
          </DialogActionsButton>
          <DialogActionsButton disabled={saving} loading={saving} type="submit" variant="primary">
            {saving ? 'Saving…' : 'Save'}
          </DialogActionsButton>
        </DialogActions>
      </form>
    </Dialog>
  )
}
