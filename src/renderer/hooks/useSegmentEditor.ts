import { useMemo, useState } from 'react'
import type { StoredSegment } from '../../shared/project'

type UseSegmentEditorOptions = {
  duration: number
}

export function useSegmentEditor({ duration }: UseSegmentEditorOptions) {
  const [segments, setSegments] = useState<StoredSegment[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selectedSegment = useMemo(
    () => segments.find((segment) => segment.id === selectedId) ?? segments[0],
    [segments, selectedId],
  )

  const replaceSegments = (next: StoredSegment[]) => {
    setSegments(next)
    setSelectedId(next[0]?.id ?? null)
  }
  const selectSegment = (segment: StoredSegment) => setSelectedId(segment.id)
  const updateSelected = (key: keyof StoredSegment, value: string | number) => {
    if (!selectedSegment) return
    setSegments((items) =>
      items.map((item) => (item.id === selectedSegment.id ? { ...item, [key]: value } : item)),
    )
  }
  const addSegment = (currentTime: number) => {
    const minimumLength = 1
    const splitAt = Math.max(0, Math.min(duration, currentTime))
    const target = segments.find(
      (segment, index) =>
        segment.start <= splitAt &&
        (splitAt < segment.end || (index === segments.length - 1 && splitAt <= segment.end)),
    )
    if (
      !target ||
      splitAt <= target.start + minimumLength ||
      target.end - minimumLength <= splitAt
    ) {
      return
    }
    const index = segments.findIndex((segment) => segment.id === target.id)
    const labels = new Set(segments.map((segment) => segment.label))
    let number = segments.length + 1
    while (labels.has(`Segment ${number}`)) number += 1
    const nextSegment: StoredSegment = {
      ...target,
      id: 'segment-' + Date.now(),
      label: `Segment ${number}`,
      start: splitAt,
    }
    const next = [...segments]
    next[index] = { ...target, end: splitAt }
    next.splice(index + 1, 0, nextSegment)
    setSegments(next)
    setSelectedId(nextSegment.id)
  }
  const deleteSelected = (): string | null => {
    if (!selectedSegment) return null
    const index = segments.findIndex((segment) => segment.id === selectedSegment.id)
    if (segments.length === 1) {
      return null
    }
    if (
      !window.confirm(
        `Delete “${selectedSegment.label}”? Its time range will be merged into the adjacent segment.`,
      )
    )
      return null
    const next = [...segments]
    const replacementIndex = 0 < index ? index - 1 : 1
    const replacement = next[replacementIndex]
    next[replacementIndex] =
      0 < index
        ? { ...replacement, end: selectedSegment.end }
        : { ...replacement, start: selectedSegment.start }
    next.splice(index, 1)
    setSegments(next)
    setSelectedId(next[0 < index ? index - 1 : 0].id)
    return selectedSegment.id
  }

  return {
    addSegment,
    deleteSelected,
    replaceSegments,
    selectedIndex: selectedSegment
      ? segments.findIndex((segment) => segment.id === selectedSegment.id)
      : -1,
    selectedSegment,
    selectSegment,
    segments,
    updateSelected,
  }
}
