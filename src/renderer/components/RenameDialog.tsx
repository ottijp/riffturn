import { useId, useRef, useState, type FormEvent } from 'react'
import { Dialog, DialogActions, DialogActionsButton } from './Dialog'
import styles from './RenameDialog.module.css'

type RenameDialogProps = {
  label: string
  value: string
  onClose: () => void
  onSave: (value: string) => void | boolean | Promise<void | boolean>
  maxLength?: number
  errorMessage?: string
}

export function RenameDialog({
  label,
  value,
  onClose,
  onSave,
  maxLength,
  errorMessage,
}: RenameDialogProps) {
  const [name, setName] = useState(value)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const savingRef = useRef(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const formId = useId()
  const close = () => {
    if (!savingRef.current) onClose()
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const next = name.trim()
    if (!next || savingRef.current) return
    savingRef.current = true
    setSaving(true)
    setError('')
    try {
      const result = await onSave(next)
      if (result !== false) onClose()
    } catch {
      setError(errorMessage ?? `Could not rename ${label.toLowerCase()}.`)
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  return (
    <Dialog
      closeLabel={`Close rename ${label.toLowerCase()} dialog`}
      closeOnBackdrop={name === value && !saving}
      title={`Rename ${label.toLowerCase()}`}
      initialFocusRef={inputRef}
      onClose={close}
    >
      <form id={formId} className={styles.form} onSubmit={(event) => void submit(event)}>
        <label>
          <div className='eyebrow'>{label}</div>
          <input
            ref={inputRef}
            onFocus={(event) => event.currentTarget.select()}
            maxLength={maxLength}
            disabled={saving}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </label>
      </form>
      <DialogActions>
        <DialogActionsButton disabled={saving} onClick={close}>
          Cancel
        </DialogActionsButton>
        <DialogActionsButton
          disabled={saving || !name.trim()}
          loading={saving}
          type="submit"
          variant="primary"
          form={formId}
        >
          Save
        </DialogActionsButton>
      </DialogActions>
    </Dialog>
  )
}
