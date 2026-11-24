import { X } from 'lucide-react'
import { useId, type ReactNode, type RefObject } from 'react'
import { classNames } from '../lib/class-names'
import styles from './Dialog.module.css'
import { Button, IconButton, type ButtonProps } from './Button'
import { Modal } from './Modal'

type DialogProps = {
  children: ReactNode
  closeLabel: string
  closeOnBackdrop?: boolean
  onClose: () => void
  size?: 'narrow' | 'standard' | 'wide'
  title: ReactNode
  initialFocusRef?: RefObject<HTMLElement | null>
}

export function DialogActionsButton(props: ButtonProps) {
  return <Button {...props} />
}

export function DialogActions({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>
}

export function Dialog({
  children,
  closeLabel,
  closeOnBackdrop = false,
  onClose,
  size = 'standard',
  title,
  initialFocusRef,
}: DialogProps) {
  const titleId = useId()
  return (
    <Modal
      closeOnBackdrop={closeOnBackdrop}
      initialFocusRef={initialFocusRef}
      onClose={onClose}
      className={classNames(
        styles.dialog,
        size === 'wide' && styles.wide,
        size === 'narrow' && styles.narrow,
      )}
      labelledBy={titleId}
    >
      <div className={styles.heading}>
        <h2 id={titleId}>{title}</h2>
        <IconButton aria-label={closeLabel} variant="ghost" onClick={onClose}>
          <X />
        </IconButton>
      </div>
      {children}
    </Modal>
  )
}
