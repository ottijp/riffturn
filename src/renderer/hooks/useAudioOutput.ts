import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { setAudioOutput } from '../lib/audio-output'

type OutputDevice = { deviceId: string; label: string }

export function useAudioOutput(audioRef: RefObject<HTMLAudioElement | null>) {
  const [devices, setDevices] = useState<OutputDevice[]>([])
  /** 画面に表示する選択中のデバイス */
  const [selectedId, setSelectedId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  /** 非同期処理が参照する選択中デバイス */
  const selectedRef = useRef('')
  const queueRef = useRef<Promise<void>>(Promise.resolve())
  /** コンポーネントがマウント済みならtrue */
  const mountedRef = useRef(false)

  const enqueue = useCallback((operation: () => Promise<void>) => {
    queueRef.current = queueRef.current.then(operation, operation)
  }, [])

  const fallback = useCallback(
    async (message: string) => {
      if ((await setAudioOutput(audioRef.current, '')) === 'selected') {
        selectedRef.current = ''
        if (mountedRef.current) {
          setSelectedId('')
          setError(`${message} Switched to System Default.`)
        }
      } else if (mountedRef.current) {
        setError(`${message} Could not switch to System Default.`)
      }
    },
    [audioRef],
  )

  /** UIでデバイスを選択したときの処理 */
  const select = useCallback(
    (deviceId: string) => {
      setBusy(true)
      enqueue(async () => {
        const result = await setAudioOutput(audioRef.current, deviceId, true)
        if (result !== 'failed') {
          selectedRef.current = result === 'selected' ? deviceId : ''
        }
        // update UI
        if (mountedRef.current) {
          switch (result) {
            case 'selected':
              setSelectedId(selectedRef.current)
              break
            case 'fallback':
              setSelectedId(selectedRef.current)
              setError('Could not switch the audio output device. Switched to System Default.')
              break
            case 'failed':
              setError(
                'Could not switch the audio output device. Could not switch to System Default.',
              )
              break
          }
          setBusy(false)
        }
      })
    },
    [audioRef, enqueue],
  )

  /** コンポーネントマウント時の処理 */
  useEffect(() => {
    mountedRef.current = true
    const mediaDevices = navigator.mediaDevices
    /** デバイスリストの更新 */
    const refresh = () => {
      enqueue(async () => {
        if (!mediaDevices?.enumerateDevices) return
        try {
          const all = await mediaDevices.enumerateDevices()
          if (!mountedRef.current) return
          const outputs = all.filter(
            (device) =>
              device.kind === 'audiooutput' &&
              device.deviceId &&
              device.deviceId !== 'default' &&
              device.deviceId !== 'communications',
          )
          setDevices(
            outputs.map((device, index) => ({
              deviceId: device.deviceId,
              label: device.label || `Output device ${index + 1}`,
            })),
          )
          // 選択中のデバイスが消えた場合はシステムデフォルトにフォールバックする
          if (
            selectedRef.current &&
            !outputs.some((device) => device.deviceId === selectedRef.current)
          ) {
            await fallback('The selected audio output device is no longer available.')
          }
        } catch {
          // 一覧取得の失敗だけではデバイスの切断とは判断できないため，何もしない
        }
      })
    }
    refresh()
    mediaDevices?.addEventListener('devicechange', refresh)
    return () => {
      mountedRef.current = false
      mediaDevices?.removeEventListener('devicechange', refresh)
    }
  }, [enqueue, fallback])

  return { devices, selectedId, busy, error, select, clearError: () => setError('') }
}
