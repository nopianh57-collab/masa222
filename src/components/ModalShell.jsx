import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import Icon from './Icon.jsx'

// Kerangka dialog CRUD. Saat `open` diberikan, dialog dibuka/ditutup oleh state;
// tanpa `open`, komponen tetap bisa dipakai dengan showModal() manual (kompatibel).
export const ModalShell = forwardRef(function ModalShell(
  {
    open,
    resetScrollKey,
    title,
    titleId = 'modal-title',
    labelledBy,
    onClose,
    wide = false,
    children,
    className = '',
  },
  forwardedRef,
) {
  const ref = useRef(null)
  useImperativeHandle(forwardedRef, () => ref.current, [])

  useEffect(() => {
    if (open === undefined) return
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  useLayoutEffect(() => {
    const dialog = ref.current
    if (!open || resetScrollKey === undefined || !dialog) return
    dialog.scrollTop = 0
    const frame = window.requestAnimationFrame(() => {
      dialog.scrollTop = 0
    })
    return () => window.cancelAnimationFrame(frame)
  }, [open, resetScrollKey])

  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? 'modal--wide' : ''} ${className}`.trim()}
      closedby="any"
      aria-labelledby={labelledBy ?? (title ? titleId : undefined)}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) ref.current.close()
      }}
    >
      {title && (
        <h2 id={titleId} className="modal__title visually-hidden">
          {title}
        </h2>
      )}
      {children}
    </dialog>
  )
})

// Tombol tutup bulat yang dipakai modal CRUD maupun modal detail.
export function ModalCloseButton({ onClick, label = 'Tutup' }) {
  return (
    <button type="button" className="icon-btn" onClick={onClick} aria-label={label}>
      <Icon name="close" size={18} />
    </button>
  )
}

export default ModalShell
