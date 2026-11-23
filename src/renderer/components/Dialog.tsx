import { X } from 'lucide-react'
import { useId, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react'
import { classNames } from '../lib/class-names'
import styles from './Dialog.module.css'
import { Button, IconButton, type ButtonProps } from './Button'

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
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pointerStartedOnBackdrop = useRef(false)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    initialFocusRef?.current?.focus()
    return () => dialog.close()
  }, [initialFocusRef])

  const isBackdrop = (
    event: React.MouseEvent<HTMLDialogElement> | React.PointerEvent<HTMLDialogElement>,
  ) => {
    const rect = event.currentTarget.getBoundingClientRect()
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onPointerDown={(event) => {
        // memorize if mouse down point is backdrop
        pointerStartedOnBackdrop.current = isBackdrop(event)
      }}
      onClick={(event) => {
        // close if both start and end point is backdrop
        if (closeOnBackdrop && pointerStartedOnBackdrop.current && isBackdrop(event)) onClose()
        pointerStartedOnBackdrop.current = false
      }}
      className={classNames(
        styles.dialog,
        size === 'wide' && styles.wide,
        size === 'narrow' && styles.narrow,
      )}
      aria-labelledby={titleId}
    >
      <div className={styles.heading}>
        <div>
          <h2 id={titleId}>{title}</h2>
        </div>
        <IconButton
          aria-label={closeLabel}
          variant="ghost"
          onClick={onClose}
        >
          <X />
        </IconButton>
      </div>
      {children}
    </dialog>
  )
}
