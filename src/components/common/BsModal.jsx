import { useEffect, useRef } from 'react'
import Modal from 'bootstrap/js/dist/modal'

/**
 * Wrapper mínimo sobre el Modal nativo de Bootstrap (focus trap, Esc, scroll-lock, backdrop, aria).
 * Controlado por `show`; `onHide` se llama cuando Bootstrap cierra (Esc, backdrop, data-bs-dismiss).
 * Renderizar con createPortal(document.body) si el padre tiene transform.
 */
export default function BsModal({
  show,
  onHide,
  labelledBy,
  className = '',
  dialogClassName = '',
  contentClassName = '',
  backdrop = true,
  keyboard = true,
  children,
}) {
  const ref = useRef(null)
  const onHideRef = useRef(onHide)
  onHideRef.current = onHide

  useEffect(() => {
    const el = ref.current
    const modal = new Modal(el, { backdrop, keyboard })
    const handleHidden = () => onHideRef.current?.()
    el.addEventListener('hidden.bs.modal', handleHidden)
    return () => {
      el.removeEventListener('hidden.bs.modal', handleHidden)
      modal.dispose()
      document.querySelectorAll('.modal-backdrop').forEach((n) => n.remove())
      document.body.classList.remove('modal-open')
      document.body.style.removeProperty('overflow')
      document.body.style.removeProperty('padding-right')
    }
  }, [backdrop, keyboard])

  useEffect(() => {
    const modal = Modal.getInstance(ref.current)
    if (!modal) return
    if (show) modal.show()
    else modal.hide()
  }, [show])

  return (
    <div ref={ref} className={`modal fade lb-bs-modal ${className}`} tabIndex={-1} aria-labelledby={labelledBy} aria-hidden="true">
      <div className={`modal-dialog ${dialogClassName}`}>
        <div className={`modal-content ${contentClassName}`}>{children}</div>
      </div>
    </div>
  )
}
