import { ArrowDown, ArrowUp, Check, Pencil, Trash2, X } from 'lucide-react'
import { useReducer, useRef, type FormEvent } from 'react'
import type { SavedLoopPreset } from '../../shared/project'
import { Button, IconButton } from './Button'
import { Dialog } from './Dialog'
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
  const editing =
    state.status === 'running'
      ? state.previous.status === 'editing'
        ? state.previous.editing
        : null
      : state.status === 'editing'
        ? state.editing
        : null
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

  const renamePreset = async (event: FormEvent) => {
    event.preventDefault()
    if (state.status !== 'editing' || operationInFlight.current) return
    const { id, draft } = state.editing
    const newName = draft.trim()
    if (!newName) {
      dispatch({ type: 'invalid', message: 'Enter a name for this loop setting.' })
      return
    }
    const editedPreset = presets.find((preset) => preset.id === id)
    if (!editedPreset) {
      dispatch({ type: 'invalid', message: 'Could not find this loop setting.' })
      return
    }
    if (newName === editedPreset.name) {
      dispatch({ type: 'cancel' })
      return
    }
    const overwrite = presets.some((preset) => preset.name === newName)
    if (overwrite && !window.confirm(`Replace “${newName}”?`)) return
    await runOperation(
      () => onRename(id, newName, overwrite),
      'Could not rename this loop setting.',
    )
  }

  const movePreset = async (index: number, offset: -1 | 1) => {
    const ids = presets.map((preset) => preset.id)
    const otherIndex = index + offset
    if (otherIndex < 0 || otherIndex >= ids.length) return
    ;[ids[index], ids[otherIndex]] = [ids[otherIndex], ids[index]]
    await runOperation(() => onReorder(ids), 'Could not reorder loop settings.')
  }

  return (
    <Dialog
      closeLabel="Close loop settings dialog"
      eyebrow="LOOP SETTINGS"
      title="Load loop setting"
      titleId="load-loop-preset-title"
      onClose={onClose}
    >
      <div className={styles.content}>
        {presets.length === 0 ? (
          <p className={styles.empty}>No saved loop settings.</p>
        ) : (
          <ul className={styles.list}>
            {presets.map((preset, index) => (
              <li key={preset.id} className={styles.row}>
                {editing?.id === preset.id ? (
                  <form
                    className={styles.renameForm}
                    onSubmit={(event) => void renamePreset(event)}
                  >
                    <input
                      aria-label={`Rename ${preset.name}`}
                      autoFocus
                      disabled={busy}
                      maxLength={100}
                      value={editing.draft}
                      onChange={(event) => dispatch({ type: 'change', draft: event.target.value })}
                      onKeyDown={(event) => {
                        if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
                          dispatch({ type: 'cancel' })
                        }
                      }}
                    />
                    <IconButton
                      aria-label="Save name"
                      title="Save name"
                      type="submit"
                      disabled={busy}
                    >
                      <Check aria-hidden="true" />
                    </IconButton>
                    <IconButton
                      aria-label="Cancel rename"
                      title="Cancel rename"
                      disabled={busy}
                      onClick={() => {
                        dispatch({ type: 'cancel' })
                      }}
                    >
                      <X aria-hidden="true" />
                    </IconButton>
                  </form>
                ) : (
                  <>
                    <Button
                      className={styles.loadButton}
                      variant="ghost"
                      disabled={busy || editing !== null}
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
                      disabled={busy || editing !== null}
                      onClick={() => {
                        dispatch({ type: 'edit', id: preset.id, name: preset.name })
                      }}
                    >
                      <Pencil aria-hidden="true" />
                    </IconButton>
                    <IconButton
                      aria-label={`Move ${preset.name} up`}
                      title={`Move ${preset.name} up`}
                      disabled={busy || editing !== null || index === 0}
                      onClick={() => void movePreset(index, -1)}
                    >
                      <ArrowUp aria-hidden="true" />
                    </IconButton>
                    <IconButton
                      aria-label={`Move ${preset.name} down`}
                      title={`Move ${preset.name} down`}
                      disabled={busy || editing !== null || index === presets.length - 1}
                      onClick={() => void movePreset(index, 1)}
                    >
                      <ArrowDown aria-hidden="true" />
                    </IconButton>
                    <IconButton
                      aria-label={`Delete ${preset.name}`}
                      title={`Delete ${preset.name}`}
                      disabled={busy || editing !== null}
                      variant="danger"
                      onClick={() => void deletePreset(preset)}
                    >
                      <Trash2 aria-hidden="true" />
                    </IconButton>
                  </>
                )}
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
  )
}
