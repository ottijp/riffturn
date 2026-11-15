import assert from 'node:assert/strict'
import test from 'node:test'
import {
  initialLoopPresetDialogState,
  loopPresetDialogReducer as transition,
} from '../src/renderer/components/loopPresetDialogState.ts'

test('rename failure preserves the draft for retry and success exits editing', () => {
  let state = transition(initialLoopPresetDialogState, { type: 'edit', id: 'a', name: 'Original' })
  state = transition(state, { type: 'change', draft: 'Revised' })
  state = transition(state, { type: 'start' })
  state = transition(state, { type: 'failure', message: 'Rename failed' })
  assert.deepEqual(state, {
    status: 'editing',
    editing: { id: 'a', draft: 'Revised' },
    error: 'Rename failed',
  })
  state = transition(state, { type: 'start' })
  state = transition(state, { type: 'success' })
  assert.deepEqual(state, initialLoopPresetDialogState)
})

test('delete or reorder failure returns to idle and a new operation clears the error on success', () => {
  let state = transition(initialLoopPresetDialogState, { type: 'start' })
  state = transition(state, { type: 'failure', message: 'Operation failed' })
  assert.deepEqual(state, { status: 'idle', error: 'Operation failed' })
  state = transition(state, { type: 'start' })
  state = transition(state, { type: 'success' })
  assert.deepEqual(state, initialLoopPresetDialogState)
})

test('editing can be cancelled and running operations ignore edit and cancel events', () => {
  let state = transition(initialLoopPresetDialogState, { type: 'edit', id: 'a', name: 'Name' })
  state = transition(state, { type: 'invalid', message: 'Name required' })
  assert.deepEqual(transition(state, { type: 'cancel' }), initialLoopPresetDialogState)
  state = transition(state, { type: 'start' })
  assert.equal(transition(state, { type: 'cancel' }), state)
  assert.equal(transition(state, { type: 'change', draft: 'Other' }), state)
})
