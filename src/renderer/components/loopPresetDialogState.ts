type Editing = { id: string; draft: string }

type ReadyState =
  | { status: 'idle'; error: string | null }
  | { status: 'editing'; editing: Editing; error: string | null }

export type LoopPresetDialogState = ReadyState | { status: 'running'; previous: ReadyState }

export type LoopPresetDialogEvent =
  | { type: 'edit'; id: string; name: string }
  | { type: 'change'; draft: string }
  | { type: 'cancel' }
  | { type: 'invalid'; message: string }
  | { type: 'start' }
  | { type: 'success' }
  | { type: 'failure'; message: string }

export const initialLoopPresetDialogState: LoopPresetDialogState = { status: 'idle', error: null }

export function loopPresetDialogReducer(
  state: LoopPresetDialogState,
  event: LoopPresetDialogEvent,
): LoopPresetDialogState {
  switch (event.type) {
    case 'edit':
      return state.status === 'idle'
        ? { status: 'editing', editing: { id: event.id, draft: event.name }, error: null }
        : state
    case 'change':
      return state.status === 'editing'
        ? { ...state, editing: { ...state.editing, draft: event.draft } }
        : state
    case 'cancel':
      return state.status === 'editing' ? { status: 'idle', error: null } : state
    case 'invalid':
      return state.status === 'editing' ? { ...state, error: event.message } : state
    case 'start':
      return state.status === 'running' ? state : { status: 'running', previous: state }
    case 'success':
      return state.status === 'running' ? { status: 'idle', error: null } : state
    case 'failure':
      return state.status === 'running' ? { ...state.previous, error: event.message } : state
  }
}
