import { useId, useState, type CSSProperties } from 'react'
import { HelpTooltip } from './HelpTooltip'
import styles from './Slider.module.css'

type SliderProps = {
  className?: string
  ariaLabel?: string
  label: string
  help?: string
  formatValue?: (value: number) => string
  min: number
  max: number
  step: number
  value: number
  onChange: (value: number) => void
}

export function Slider({
  className,
  ariaLabel,
  label,
  help,
  formatValue,
  min,
  max,
  step,
  value,
  onChange,
}: SliderProps) {
  const id = useId()
  const [helpOpen, setHelpOpen] = useState(false)

  return (
    <div className={`${styles.root} ${className ?? ''}`}>
      <div className={styles.heading}>
        <label htmlFor={id}>{label}</label>{' '}
        {help && (
          <HelpTooltip
            label={`About ${label.toLowerCase()}`}
            isOpen={helpOpen}
            onOpenChange={setHelpOpen}
          >
            {help}
          </HelpTooltip>
        )}
        <div className={styles.spacer} />
        <output htmlFor={id}>{formatValue ? formatValue(value) : value}</output>
      </div>
      <input
        id={id}
        aria-label={ariaLabel}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--slider-progress': `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  )
}
