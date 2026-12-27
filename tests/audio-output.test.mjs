import assert from 'node:assert/strict'
import test from 'node:test'
import { setAudioOutput } from '../src/renderer/lib/audio-output.ts'

test('selects the requested device without resetting the output', async () => {
  const calls = []
  const result = await setAudioOutput({ setSinkId: async (id) => calls.push(id) }, 'speakers', true)
  assert.equal(result, 'selected')
  assert.deepEqual(calls, ['speakers'])
})

test('falls back to system output when device selection fails', async () => {
  const calls = []
  const result = await setAudioOutput(
    {
      setSinkId: async (id) => {
        calls.push(id)
        if (id) throw new Error('disconnected')
      },
    },
    'speakers',
    true,
  )
  assert.equal(result, 'fallback')
  assert.deepEqual(calls, ['speakers', ''])
})

test('reports failure when both selection and fallback fail', async () => {
  const result = await setAudioOutput(
    {
      setSinkId: async () => {
        throw new Error('failed')
      },
    },
    'speakers',
    true,
  )
  assert.equal(result, 'failed')
})

test('does not try system output when fallback is disabled', async () => {
  const calls = []
  const result = await setAudioOutput(
    {
      setSinkId: async (id) => {
        calls.push(id)
        throw new Error('failed')
      },
    },
    'speakers',
  )
  assert.equal(result, 'failed')
  assert.deepEqual(calls, ['speakers'])
})

test('does not retry the system output when it fails', async () => {
  const calls = []
  const result = await setAudioOutput(
    {
      setSinkId: async (id) => {
        calls.push(id)
        throw new Error('failed')
      },
    },
    '',
    true,
  )
  assert.equal(result, 'failed')
  assert.deepEqual(calls, [''])
})
