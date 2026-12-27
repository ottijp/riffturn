import { Pause, Play, RotateCcw, StepBack, StepForward } from 'lucide-react'
import type { LoopMode, StoredSegment } from '../../shared/project'
import type { useAudioOutput } from '../hooks/useAudioOutput'
import { formatGainDb } from '../lib/format'
import styles from './PlaybackController.module.css'
import { Button, IconButton } from './Button'
import { TimelineToolbar } from './TimelineToolbar'
import { Slider } from './Slider'

type PlaybackControllerProps = {
  activeSegment: StoredSegment
  audioLoading: boolean
  audioOutput: ReturnType<typeof useAudioOutput>
  currentTime: number
  duration: number
  formatTime: (value: number) => string
  loopMode: LoopMode
  masterGainDb: number
  masterSpeed: number
  onMasterGainChange: (gainDb: number) => void
  onMasterSpeedChange: (speed: number) => void
  onMoveSegment: (offset: -1 | 1) => void
  onSeek: (time: number, source: 'skip-back' | 'skip-forward') => void
  onStartPractice: () => void
  onTogglePlayback: () => void
  playing: boolean
  projectsLoading: boolean
  selectedIndex: number
  segmentCount: number
}

export function PlaybackController({
  activeSegment,
  audioLoading,
  audioOutput,
  currentTime,
  duration,
  formatTime,
  loopMode,
  masterGainDb,
  masterSpeed,
  onMasterGainChange,
  onMasterSpeedChange,
  onMoveSegment,
  onSeek,
  onStartPractice,
  onTogglePlayback,
  playing,
  projectsLoading,
  selectedIndex,
  segmentCount,
}: PlaybackControllerProps) {
  const isLoading = projectsLoading || audioLoading

  return (
    <div className={styles.transport}>
      <div className={styles.left}>
        <IconButton
          aria-label="Play from the start of the loop range"
          title={loopMode === 'none' ? 'Set a loop range' : 'Pray from loop start'}
          className={styles.iconButton}
          size="xl"
          disabled={loopMode === 'none' || isLoading}
          onClick={onStartPractice}
        >
          <RotateCcw />
        </IconButton>
      </div>
      <div className={styles.playback}>
        <IconButton
          className={styles.iconButton}
          size="xl"
          onClick={() => onMoveSegment(-1)}
          aria-label="Go to previous segment"
        >
          <StepBack />
        </IconButton>
        <Button
          className={`${styles.iconButton} ${styles.seekButton}`}
          size="xl"
          onClick={() => onSeek(Math.max(0, currentTime - 10), 'skip-back')}
          aria-label="Go back 10 seconds"
        >
          −10s
        </Button>
        <IconButton
          aria-label={
            projectsLoading
              ? 'Preparing projects'
              : audioLoading
                ? 'Loading audio'
                : playing
                  ? 'Pause'
                  : 'Play'
          }
          aria-busy={isLoading}
          className={styles.iconButton}
          disabled={isLoading}
          loading={isLoading}
          size="xl"
          variant="primary"
          onClick={onTogglePlayback}
        >
          {playing ? <Pause /> : <Play />}
        </IconButton>
        <Button
          className={`${styles.iconButton} ${styles.seekButton}`}
          size="xl"
          onClick={() => onSeek(Math.min(duration, currentTime + 10), 'skip-forward')}
          aria-label="Go forward 10 seconds"
        >
          +10s
        </Button>
        <IconButton
          className={styles.iconButton}
          size="xl"
          disabled={selectedIndex >= segmentCount - 1}
          onClick={() => onMoveSegment(1)}
          aria-label="Go to next segment"
        >
          <StepForward />
        </IconButton>
      </div>
      <div className={styles.right}>
        <div className={styles.now}>
          <span className={styles.currentTime}>{formatTime(currentTime)}</span>
          <span className={styles.duration}> / {formatTime(duration)}</span>
          <TimelineToolbar activeSegment={activeSegment} masterSpeed={masterSpeed} />
        </div>
      </div>
      <div className={styles.masterControls}>
        <Slider
          label="Master Speed"
          ariaLabel="Master speed"
          formatValue={(value) => `${value.toFixed(2)}×`}
          min={0.5}
          max={1}
          step={0.05}
          value={masterSpeed}
          onChange={onMasterSpeedChange}
          className={styles.masterControlItem}
        />
        <Slider
          label="Master Volume"
          ariaLabel="Master volume"
          formatValue={formatGainDb}
          min={-48}
          max={24}
          step={1}
          value={masterGainDb}
          onChange={onMasterGainChange}
          className={styles.masterControlItem}
        />
        <label className={styles.outputControl}>
          <span>Audio Output</span>
          <select
            value={audioOutput.selectedId}
            disabled={audioOutput.busy}
            onChange={(event) => audioOutput.select(event.target.value)}
          >
            <option value="">System Default</option>
            {audioOutput.selectedId &&
              !audioOutput.devices.some((device) => device.deviceId === audioOutput.selectedId) && (
                <option value={audioOutput.selectedId}>Unavailable output device</option>
              )}
            {audioOutput.devices.map((device) => (
              <option key={device.deviceId} value={device.deviceId}>
                {device.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}
