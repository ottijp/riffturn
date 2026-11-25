import type { ReactNode } from 'react'
import { classNames } from '../lib/class-names'
import styles from './Panel.module.css'

type PanelProps = {
  'aria-label': string
  children: ReactNode
  className?: string
  title: ReactNode
}

export function PanelActions({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>
}

export function Panel({ 'aria-label': label, children, className, title }: PanelProps) {
  return (
    <section className={classNames(styles.root, className)} aria-label={label}>
      <h2>{title}</h2>
      {children}
    </section>
  )
}
