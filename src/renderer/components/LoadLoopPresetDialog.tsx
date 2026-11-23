import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react'
import { useReducer, useRef, useState } from 'react'
import type { SavedLoopPreset } from '../../shared/project'
import { Button, IconButton } from './Button'
import { Dialog } from './Dialog'
import { RenameDialog } from './RenameDialog'
import styles from './LoadLoopPresetDialog.module.css'
import { initialLoopPresetDialogState, loopPresetDialogReducer } from './loopPresetDialogState'

type LoadLoopPresetDialogProps = {
  onClose: () => void
  onDelete: (id: string) => Promise<void>
  onLoad: (preset: SavedLoopPreset) => void
  onRename: (id: string, newName: string, overwrite: boolean) => Promise<void>
  onReorder: (ids: string[]) => Promise<void>
  presets: SavedLoopPreset[]
}

export function LoadLoopPresetDialog({
  onClose,
  onDelete,
  onLoad,
  onRename,
  onReorder,
  presets,
}: LoadLoopPresetDialogProps) {
  const [state, dispatch] = useReducer(loopPresetDialogReducer, initialLoopPresetDialogState)
  const operationInFlight = useRef(false)
  const busy = state.status === 'running'
  const [editing, setEditing] = useState<SavedLoopPreset | null>(null)
  const error = state.status === 'running' ? null : state.error

  const runOperation = async (operation: () => Promise<void>, errorMessage: string) => {
    if (operationInFlight.current) return
    operationInFlight.current = true
    dispatch({ type: 'start' })
    try {
      await operation()
      dispatch({ type: 'success' })
    } catch {
      dispatch({ type: 'failure', message: errorMessage })
    } finally {
      operationInFlight.current = false
    }
  }

  const deletePreset = async (preset: SavedLoopPreset) => {
    if (!window.confirm(`Delete “${preset.name}”?`)) return
    await runOperation(() => onDelete(preset.id), 'Could not delete this loop setting.')
  }

  const renamePreset = async (newName: string) => {
    if (!editing) return false
    if (newName === editing.name) return
    const overwrite = presets.some((preset) => preset.name === newName)
    if (overwrite && !window.confirm(`Replace “${newName}”?`)) return false
    await onRename(editing.id, newName, overwrite)
  }

  const movePreset = async (index: number, offset: -1 | 1) => {
    const ids = presets.map((preset) => preset.id)
    const otherIndex = index + offset
    if (otherIndex < 0 || otherIndex >= ids.length) return
    ;[ids[index], ids[otherIndex]] = [ids[otherIndex], ids[index]]
    await runOperation(() => onReorder(ids), 'Could not reorder loop settings.')
  }

  return (
    <>
      <Dialog
        closeOnBackdrop
        closeLabel="Close loop settings dialog"
        eyebrow="LOOP SETTINGS"
        title="Load loop setting"
        onClose={onClose}
      >
        <div className={styles.content}>
          {presets.length === 0 ? (
            <p className={styles.empty}>No saved loop settings.</p>
          ) : (
            <ul className={styles.list}>
              {presets.map((preset, index) => (
                <li key={preset.id} className={styles.row}>
                  <Button
                    className={styles.loadButton}
                    variant="ghost"
                    disabled={busy}
                    onClick={() => {
                      onLoad(preset)
                      onClose()
                    }}
                  >
                    {preset.name}
                  </Button>
                  <IconButton
                    aria-label={`Rename ${preset.name}`}
                    title={`Rename ${preset.name}`}
                    disabled={busy}
                    onClick={() => setEditing(preset)}
                  >
                    <Pencil />
                  </IconButton>
                  <IconButton
                    aria-label={`Move ${preset.name} up`}
                    title={`Move ${preset.name} up`}
                    disabled={busy || index === 0}
                    onClick={() => void movePreset(index, -1)}
                  >
                    <ArrowUp />
                  </IconButton>
                  <IconButton
                    aria-label={`Move ${preset.name} down`}
                    title={`Move ${preset.name} down`}
                    disabled={busy || index === presets.length - 1}
                    onClick={() => void movePreset(index, 1)}
                  >
                    <ArrowDown />
                  </IconButton>
                  <IconButton
                    aria-label={`Delete ${preset.name}`}
                    title={`Delete ${preset.name}`}
                    disabled={busy}
                    variant="danger"
                    onClick={() => void deletePreset(preset)}
                  >
                    <Trash2 />
                  </IconButton>
                </li>
              ))}
            </ul>
          )}
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
        </div>
      </Dialog>
      {editing && (
        <RenameDialog
          label="Loop setting name"
          value={editing.name}
          maxLength={100}
          errorMessage="Could not rename this loop setting."
          onClose={() => setEditing(null)}
          onSave={renamePreset}
        />
      )}
    </>
  )
}
