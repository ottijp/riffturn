import { useEffect, useState } from 'react'
import { Crosshair } from 'lucide-react'
import type { LoopMode, SavedLoopPreset, StoredSegment } from '../../shared/project'
import { formatDuration } from '../lib/format'
import { HelpTooltip } from './HelpTooltip'
import { LoopModeSelector } from './LoopModeSelector'
import { Button, IconButton } from './Button'
import { SaveLoopPresetDialog } from './SaveLoopPresetDialog'
import { LoadLoopPresetDialog } from './LoadLoopPresetDialog'
import styles from './PracticeSettingsPanel.module.css'

type Boundary = 'start' | 'end'

type PracticeSettingsPanelProps = {
  currentTime: number
  defaultDelayBeforeMs: number
  defaultPostrollMs: number
  defaultPrerollMs: number
  duration: number
  loopMode: LoopMode
  loopRange: [number, number]
  onDefaultDelayBeforeChange: (value: number) => void
  onDefaultPostrollChange: (value: number) => void
  onDefaultPrerollChange: (value: number) => void
  onLoopModeChange: (mode: LoopMode) => void
  onLoopRangeChange: (range: [number, number]) => void
  onDeleteLoopPreset: (id: string) => Promise<void>
  onRenameLoopPreset: (id: string, newName: string, overwrite: boolean) => Promise<void>
  onReorderLoopPresets: (ids: string[]) => Promise<void>
  onLoadLoopPreset: (preset: SavedLoopPreset) => void
  onSaveLoopPreset: (name: string, overwrite: boolean) => Promise<void>
  loopPresets: SavedLoopPreset[]
  segments: StoredSegment[]
}

export function PracticeSettingsPanel({
  currentTime,
  defaultDelayBeforeMs,
  defaultPostrollMs,
  defaultPrerollMs,
  duration,
  loopMode,
  loopRange,
  onDefaultDelayBeforeChange,
  onDefaultPostrollChange,
  onDefaultPrerollChange,
  onLoopModeChange,
  onLoopRangeChange,
  onDeleteLoopPreset,
  onRenameLoopPreset,
  onReorderLoopPresets,
  onLoadLoopPreset,
  onSaveLoopPreset,
  loopPresets,
  segments,
}: PracticeSettingsPanelProps) {
  const [timeLoopStartDraft, setTimeLoopStartDraft] = useState(loopRange[0].toFixed(2))
  const [timeLoopEndDraft, setTimeLoopEndDraft] = useState(loopRange[1].toFixed(2))
  const [savePresetDialogOpen, setSavePresetDialogOpen] = useState(false)
  const [loadPresetDialogOpen, setLoadPresetDialogOpen] = useState(false)
  const [openHelp, setOpenHelp] = useState<'delay' | 'preroll' | 'postroll' | null>(null)
  const loopStartIndex = Math.max(
    0,
    segments.findIndex((segment) => segment.start <= loopRange[0] && loopRange[0] < segment.end),
  )
  const loopEndIndex = Math.max(
    loopStartIndex,
    segments.findIndex((segment) => segment.start < loopRange[1] && loopRange[1] <= segment.end),
  )

  useEffect(() => {
    // format time precision
    if (loopMode !== 'time') return
    setTimeLoopStartDraft(loopRange[0].toFixed(2))
    setTimeLoopEndDraft(loopRange[1].toFixed(2))
  }, [loopMode, loopRange])

  // commit user input time boundary
  const commitTimeLoopBoundary = (boundary: Boundary) => {
    const draft = boundary === 'start' ? timeLoopStartDraft : timeLoopEndDraft
    if (draft === loopRange[boundary === 'start' ? 0 : 1].toFixed(2)) return
    const value = Number(draft)
    if (draft.trim() === '' || !Number.isFinite(value)) {
      // revert draft in case of invalid input
      if (boundary === 'start') setTimeLoopStartDraft(loopRange[0].toFixed(2))
      else setTimeLoopEndDraft(loopRange[1].toFixed(2))
      return
    }
    const time = Math.max(0, Math.min(duration, value))
    if (
      (boundary === 'start' && time > loopRange[1]) ||
      (boundary === 'end' && time < loopRange[0])
    ) {
      // revert draft in case of invalid time order
      if (boundary === 'start') setTimeLoopStartDraft(loopRange[0].toFixed(2))
      else setTimeLoopEndDraft(loopRange[1].toFixed(2))
      return
    }
    if (boundary === 'start') setTimeLoopStartDraft(time.toFixed(2))
    else setTimeLoopEndDraft(time.toFixed(2))
    onLoopRangeChange(boundary === 'start' ? [time, loopRange[1]] : [loopRange[0], time])
  }

  const setTimeLoopBoundaryToCurrentTime = (boundary: Boundary) => {
    if (boundary === 'start') {
      onLoopRangeChange([currentTime, Math.max(currentTime, loopRange[1])])
      return
    }
    onLoopRangeChange([Math.min(loopRange[0], currentTime), currentTime])
  }

  const setLoopStartSegment = (index: number) => {
    // keep consistency of segment order
    const endIndex = Math.max(index, loopEndIndex)
    onLoopRangeChange([segments[index].start, segments[endIndex].end])
  }

  const setLoopEndSegment = (index: number) => {
    // keep consistency of segment order
    const startIndex = Math.min(index, loopStartIndex)
    onLoopRangeChange([segments[startIndex].start, segments[index].end])
  }

  return (
    <section className={styles.root} aria-label="Track practice settings">
      <h2 className="eyebrow">PLAYBACK SETTINGS</h2>
      <div className={styles.loopSettings}>
        <div>
          <div className="eyebrow">LOOP</div>
          <LoopModeSelector mode={loopMode} onChange={onLoopModeChange} />
        </div>
        {loopMode === 'segment' && (
          <div className={styles.loopSegmentControls}>
            <div>
              <div className="eyebrow">Start</div>
              <select
                value={loopStartIndex}
                onChange={(event) => setLoopStartSegment(Number(event.target.value))}
              >
                {segments.map((segment, index) => (
                  <option key={segment.id} value={index}>
                    {segment.label} · {formatDuration(segment.start)}
                  </option>
                ))}
              </select>
            </div>
            <span className={styles.loopRangeArrow} aria-hidden="true">
              →
            </span>
            <div>
              <div className="eyebrow">End</div>
              <select
                value={loopEndIndex}
                onChange={(event) => setLoopEndSegment(Number(event.target.value))}
              >
                {segments.map((segment, index) => (
                  <option key={segment.id} value={index}>
                    {segment.label} · {formatDuration(segment.end)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
        {loopMode === 'time' && (
          <div className={styles.loopSegmentControls}>
            <div className={styles.timeLoopField}>
              <label className="eyebrow" htmlFor="loop-start-time">
                Start
              </label>
              <div className={styles.timeLoopInput}>
                <input
                  id="loop-start-time"
                  type="text"
                  inputMode="decimal"
                  aria-label="Loop start time"
                  value={timeLoopStartDraft}
                  onChange={(event) => setTimeLoopStartDraft(event.target.value)}
                  onBlur={() => commitTimeLoopBoundary('start')}
                  onKeyDown={(event) => {
                    if (event.nativeEvent.isComposing) return
                    if (event.key === 'Enter') event.currentTarget.blur()
                    if (event.key === 'Escape') setTimeLoopStartDraft(loopRange[0].toFixed(2))
                  }}
                />
                <IconButton
                  aria-label="Set loop start to current position"
                  title="Set loop start to current position"
                  size="xl"
                  onClick={() => setTimeLoopBoundaryToCurrentTime('start')}
                >
                  <Crosshair />
                </IconButton>
              </div>
            </div>
            <span className={styles.loopRangeArrow} aria-hidden="true">
              →
            </span>
            <div className={styles.timeLoopField}>
              <label className="eyebrow" htmlFor="loop-end-time">
                End
              </label>
              <div className={styles.timeLoopInput}>
                <input
                  id="loop-end-time"
                  type="text"
                  inputMode="decimal"
                  aria-label="Loop end time"
                  value={timeLoopEndDraft}
                  onChange={(event) => setTimeLoopEndDraft(event.target.value)}
                  onBlur={() => commitTimeLoopBoundary('end')}
                  onKeyDown={(event) => {
                    if (event.nativeEvent.isComposing) return
                    if (event.key === 'Enter') event.currentTarget.blur()
                    if (event.key === 'Escape') setTimeLoopEndDraft(loopRange[1].toFixed(2))
                  }}
                />
                <IconButton
                  aria-label="Set loop end to current position"
                  title="Set loop end to current position"
                  size="xl"
                  onClick={() => setTimeLoopBoundaryToCurrentTime('end')}
                >
                  <Crosshair />
                </IconButton>
              </div>
            </div>
          </div>
        )}
      </div>
      {loopMode !== 'none' && (
        <div className={styles.timingControls}>
          <div>
            <span className={styles.sliderLabel}>
              <span className="eyebrow">
                Start delay{' '}
                <HelpTooltip
                  label="About start delay"
                  isOpen={openHelp === 'delay'}
                  onOpenChange={(open) => setOpenHelp(open ? 'delay' : null)}
                >
                  Wait for the specified number of seconds before playback starts.
                </HelpTooltip>
              </span>
              <output>{(defaultDelayBeforeMs / 1000).toFixed(1)} s</output>
            </span>
            <input
              type="range"
              min="0"
              max="10"
              step=".5"
              value={defaultDelayBeforeMs / 1000}
              onChange={(event) => onDefaultDelayBeforeChange(Number(event.target.value) * 1000)}
            />
          </div>
          <div>
            <span className={styles.sliderLabel}>
              <span className="eyebrow">
                Preroll{' '}
                <HelpTooltip
                  label="About preroll"
                  isOpen={openHelp === 'preroll'}
                  onOpenChange={(open) => setOpenHelp(open ? 'preroll' : null)}
                >
                  Play from before the start of the loop range to hear the lead-in.
                </HelpTooltip>
              </span>
              <output>{defaultPrerollMs / 1000} s</output>
            </span>
            <input
              type="range"
              min="0"
              max="10"
              step=".5"
              value={defaultPrerollMs / 1000}
              onChange={(event) => onDefaultPrerollChange(Number(event.target.value) * 1000)}
            />
          </div>
          <div>
            <span className={styles.sliderLabel}>
              <span className="eyebrow">
                Postroll{' '}
                <HelpTooltip
                  label="About postroll"
                  isOpen={openHelp === 'postroll'}
                  onOpenChange={(open) => setOpenHelp(open ? 'postroll' : null)}
                >
                  Continue playing for the specified number of seconds after the loop range before
                  repeating.
                </HelpTooltip>
              </span>
              <output>{defaultPostrollMs / 1000} s</output>
            </span>
            <input
              type="range"
              min="0"
              max="10"
              step=".5"
              value={defaultPostrollMs / 1000}
              onChange={(event) => onDefaultPostrollChange(Number(event.target.value) * 1000)}
            />
          </div>
        </div>
      )}
      <div className={styles.presetActions}>
        <Button
          disabled={loopMode === 'none'}
          title={loopMode === 'none' ? 'Set a loop range before saving.' : undefined}
          onClick={() => setSavePresetDialogOpen(true)}
        >
          Save
        </Button>
        <Button onClick={() => setLoadPresetDialogOpen(true)}>Load</Button>
      </div>
      {savePresetDialogOpen && (
        <SaveLoopPresetDialog
          existingNames={loopPresets.map((preset) => preset.name)}
          onClose={() => setSavePresetDialogOpen(false)}
          onSave={onSaveLoopPreset}
        />
      )}
      {loadPresetDialogOpen && (
        <LoadLoopPresetDialog
          presets={loopPresets}
          onClose={() => setLoadPresetDialogOpen(false)}
          onDelete={onDeleteLoopPreset}
          onRename={onRenameLoopPreset}
          onReorder={onReorderLoopPresets}
          onLoad={onLoadLoopPreset}
        />
      )}
    </section>
  )
}
