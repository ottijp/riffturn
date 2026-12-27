type AudioSink = Pick<HTMLAudioElement, 'setSinkId'>

/**
 * 音声の出力先を変更する．デバイスIDが空文字の場合はシステム既定の出力先を指定する．
 * fallbackToSystem（既定値false）が有効な場合，指定したデバイスへの切り替えに失敗すると，
 * システム既定の出力先への切り替えを試みる．
 *
 * @returns 指定した出力先への切り替えに成功した場合はselected，フォールバックに
 * 成功した場合はfallback，いずれも成功しなかった場合はfailedを返す．
 */
export async function setAudioOutput(
  audio: AudioSink | null,
  deviceId: string,
  fallbackToSystem = false,
): Promise<'selected' | 'fallback' | 'failed'> {
  if (!audio || typeof audio.setSinkId !== 'function') return 'failed'
  try {
    await audio.setSinkId(deviceId)
    return 'selected'
  } catch {
    if (!fallbackToSystem || deviceId === '') return 'failed'
    try {
      await audio.setSinkId('')
      return 'fallback'
    } catch {
      return 'failed'
    }
  }
}
