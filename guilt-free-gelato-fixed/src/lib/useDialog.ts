import { useEffect, useRef } from 'react'

// Opens and closes a native <dialog> as a modal.
// The browser handles keeping keyboard focus inside it and returning focus afterwards.
// Escape and clicking the dark backdrop both call onClose.
export function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }

    // Stop the page behind from scrolling while any dialog is open
    const anyOpen = document.querySelector('dialog[open]') !== null
    document.documentElement.classList.toggle('modal-open', anyOpen)
  }, [open])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return

    const handleCancel = (event: Event) => {
      event.preventDefault()
      onClose()
    }
    // A click directly on the <dialog> element (not its content) means the backdrop was clicked
    const handleClick = (event: MouseEvent) => {
      if (event.target === dialog) onClose()
    }

    dialog.addEventListener('cancel', handleCancel)
    dialog.addEventListener('click', handleClick)
    return () => {
      dialog.removeEventListener('cancel', handleCancel)
      dialog.removeEventListener('click', handleClick)
    }
  }, [onClose])

  return ref
}
