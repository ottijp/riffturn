import { useRef, useState, type FormEvent } from 'react'
import { Dialog } from './Dialog'
import styles from './SaveLoopPresetDialog.module.css'
import { Button } from './Button'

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
      eyebrow="LOOP SETTINGS"
      title="Save loop setting"
      initialFocusRef={inputRef}
      onClose={onClose}
    >
      <form className={styles.form} onSubmit={(event) => void submit(event)}>
        <label>
          Name
          <input
            ref={inputRef}
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        {error && <p className={styles.error}>{error}</p>}
        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={saving} loading={saving} type="submit" variant="primary">
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
