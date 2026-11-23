import { Info } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import styles from './HelpTooltip.module.css'
import { Tooltip } from './Tooltip'
import { IconButton } from './Button'

type HelpTooltipProps = {
  children: ReactNode
  label: string
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

export function HelpTooltip({ children, label, isOpen, onOpenChange }: HelpTooltipProps) {
  const rootRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const close = (event: PointerEvent) => {
      if (!(event.target instanceof Node) || !rootRef.current?.contains(event.target))
        onOpenChange(false)
    }
    window.addEventListener('pointerdown', close)
    return () => window.removeEventListener('pointerdown', close)
  }, [isOpen, onOpenChange])

  return (
    <span ref={rootRef} className={`${styles.root} ${isOpen ? styles.anchor : ''}`}>
      <IconButton
        aria-label={label}
        aria-expanded={isOpen}
        active={isOpen}
        size="sm"
        variant="ghost"
        onClick={() => onOpenChange(!isOpen)}
      >
        <Info />
      </IconButton>
      {isOpen && (
        <Tooltip anchorName="--help-tooltip-anchor" placement="below">
          {children}
        </Tooltip>
      )}
    </span>
  )
}
