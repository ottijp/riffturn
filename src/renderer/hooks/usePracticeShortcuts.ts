import { useEffect } from 'react'
import type { LoopMode } from '../../shared/project'

type PracticeShortcutOptions = {
  currentTime: number
  loopMode: LoopMode
  loopStart: number
  moveSegment: (offset: -1 | 1) => void
  seek: (time: number) => void
  startPractice: (time: number) => void
  togglePlayback: () => Promise<void>
}

export function usePracticeShortcuts({
  currentTime,
  loopMode,
  loopStart,
  moveSegment,
  seek,
  startPractice,
  togglePlayback,
}: PracticeShortcutOptions) {
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
      const target = event.target instanceof Element ? event.target : null
      const isEditing = Boolean(
        target?.closest('input:not([type="range"]), textarea, select, [contenteditable="true"]'),
      )
      const isRange = Boolean(target?.closest('input[type="range"]'))
      const isButton = Boolean(target?.closest('button, a'))
      if (event.code === 'Space') {
        if (event.repeat || isEditing || isRange || isButton) return
        event.preventDefault()
        void togglePlayback()
        return
      }
      if (event.code === 'KeyL') {
        if (event.repeat || isEditing || loopMode === 'none') return
        event.preventDefault()
        startPractice(loopStart)
        return
      }
      if (event.code !== 'ArrowLeft' && event.code !== 'ArrowRight') return
      if (isEditing || isRange || isButton) return
      event.preventDefault()
      if (event.shiftKey) seek(currentTime + (event.code === 'ArrowLeft' ? -10 : 10))
      else moveSegment(event.code === 'ArrowLeft' ? -1 : 1)
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [currentTime, loopMode, loopStart, moveSegment, seek, startPractice, togglePlayback])
}
