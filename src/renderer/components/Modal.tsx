import {
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type AnimationEventHandler,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import styles from './Modal.module.css'

type ModalProps = {
  children: ReactNode
  className: string
  closeOnBackdrop?: boolean
  initialFocusRef?: RefObject<HTMLElement | null>
  labelledBy: string
  onClose: () => void
  onAnimationEnd?: AnimationEventHandler<HTMLDialogElement>
}

export function Modal({
  children,
  className,
  closeOnBackdrop = false,
  initialFocusRef,
  labelledBy,
  onClose,
  onAnimationEnd,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pointerStartedOnBackdrop = useRef(false)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    initialFocusRef?.current?.focus()
    return () => dialog.close()
  }, [initialFocusRef])

  const isBackdrop = (event: MouseEvent<HTMLDialogElement> | PointerEvent<HTMLDialogElement>) => {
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
      className={`${styles.modal} ${className}`}
      aria-labelledby={labelledBy}
      onAnimationEnd={onAnimationEnd}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onPointerDown={(event) => {
        pointerStartedOnBackdrop.current = isBackdrop(event)
      }}
      onClick={(event) => {
        if (closeOnBackdrop && pointerStartedOnBackdrop.current && isBackdrop(event)) onClose()
        pointerStartedOnBackdrop.current = false
      }}
    >
      {children}
    </dialog>
  )
}
