import { Repeat2 } from 'lucide-react'
import type { StoredSegment } from '../../shared/project'
import { formatGainDb } from '../lib/format'
import styles from './SegmentActionLane.module.css'
import { IconButton } from './Button'

type SegmentActionLaneProps = {
  duration: number
  onSetSingleSegmentLoop: (segment: StoredSegment) => void
  segments: StoredSegment[]
}

export function SegmentActionLane({
  duration,
  onSetSingleSegmentLoop,
  segments,
}: SegmentActionLaneProps) {
  return (
    <div className={styles.root} aria-label="Segment loop settings">
      {segments.map((segment) => (
        <div
          key={segment.id}
          className={styles.slot}
          style={{
            left: `${(segment.start / duration) * 100}%`,
            width: `${((segment.end - segment.start) / duration) * 100}%`,
          }}
        >
          <span className={styles.meta}>
            <span>{segment.speed.toFixed(2)}×</span>
            <span>{formatGainDb(segment.gainDb)}</span>
          </span>
          <IconButton
            className={styles.loopButton}
            aria-label={`Set ${segment.label} as the loop range and play`}
            title={`Set ${segment.label} as the loop range and play`}
            onClick={() => onSetSingleSegmentLoop(segment)}
            variant="ghost"
          >
            <Repeat2 />
          </IconButton>
        </div>
      ))}
    </div>
  )
}
