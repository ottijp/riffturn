import { forwardRef, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import styles from './TooltipPosition.module.css'

type TooltipProps = {
  children: ReactNode
  className?: string
  placement: 'above' | 'below'
  anchorName: string
}

export const Tooltip = forwardRef<HTMLSpanElement, TooltipProps>(function Tooltip(
  { children, className, placement, anchorName },
  ref,
) {
  return createPortal(
    <span
      ref={ref}
      className={`${styles.positioned} ${styles[placement]} ${className ?? ''}`}
      style={{ '--tooltip-anchor': anchorName } as CSSProperties}
      role="tooltip"
    >
      {children}
    </span>,
    document.body,
  )
})
