import type { StoredSegment } from '../../shared/project'
import { formatGainDb } from '../lib/format'
import styles from './TimelineToolbar.module.css'

export function TimelineToolbar({
  activeSegment,
  masterSpeed,
}: {
  activeSegment: StoredSegment
  masterSpeed: number
}) {
  return (
    <p className={styles.status}>
      {activeSegment.label} · {activeSegment.speed.toFixed(2)}× · Effective:{' '}
      {(activeSegment.speed * masterSpeed).toFixed(3).replace(/0$/, '')}× ·{' '}
      {formatGainDb(activeSegment.gainDb)}
    </p>
  )
}
