import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import ModalShell from './ModalShell.jsx'

// Pengganti native `window.confirm/alert/prompt`: promise-based, bisa di-style,
// tidak memblokir main thread. Dipasang sekali di main.jsx.
const FeedbackContext = createContext(null)

export function useFeedback() {
  const context = useContext(FeedbackContext)
  if (!context) throw new Error('useFeedback harus dipakai di dalam <FeedbackProvider>.')
  return context
}

let toastSeq = 0

export function FeedbackProvider({ children }) {
  const [dialog, setDialog] = useState(null)
  const [promptValue, setPromptValue] = useState('')
  const [toasts, setToasts] = useState([])
  const resolveRef = useRef(null)
  const timersRef = useRef(new Map())

  const dismissToast = useCallback((id) => {
    const timer = timersRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timersRef.current.delete(id)
    }
    setToasts((list) => list.filter((toast) => toast.id !== id))
  }, [])

  // Notifikasi ringan non-blokir. Kembalikan id agar bisa ditutup manual.
  const notify = useCallback(
    (message, options = {}) => {
      const id = ++toastSeq
      const tone = options.tone ?? 'info'
      const duration = options.duration ?? 4000
      setToasts((list) => [...list, { id, message, tone }])
      if (duration > 0) {
        timersRef.current.set(
          id,
          setTimeout(() => dismissToast(id), duration),
        )
      }
      return id
    },
    [dismissToast],
  )

  useEffect(
    () => () => {
      timersRef.current.forEach(clearTimeout)
      timersRef.current.clear()
    },
    [],
  )

  const openDialog = useCallback(
    (config) =>
      new Promise((resolve) => {
        resolveRef.current = resolve
        setDialog(config)
      }),
    [],
  )

  const settle = useCallback((result) => {
    setDialog(null)
    const resolve = resolveRef.current
    resolveRef.current = null
    if (resolve) resolve(result)
  }, [])

  // confirm() -> Promise<boolean>, prompt() -> Promise<string|null>
  const confirm = useCallback(
    (options = {}) => openDialog({ kind: 'confirm', tone: 'default', ...options }),
    [openDialog],
  )

  const prompt = useCallback(
    (options = {}) => {
      setPromptValue(options.defaultValue ?? '')
      return openDialog({ kind: 'prompt', tone: 'default', ...options })
    },
    [openDialog],
  )

  const value = useMemo(() => ({ confirm, prompt, notify }), [confirm, prompt, notify])

  const isPrompt = dialog?.kind === 'prompt'
  const cancelResult = isPrompt ? null : false

  return (
    <FeedbackContext.Provider value={value}>
      {children}

      <ModalShell
        open={Boolean(dialog)}
        labelledBy="feedback-dialog-title"
        onClose={() => settle(cancelResult)}
      >
        {dialog && (
          <form
            className="modal__form feedback-dialog"
            onSubmit={(event) => {
              event.preventDefault()
              settle(isPrompt ? promptValue : true)
            }}
          >
            <h2 id="feedback-dialog-title" className="modal__title">
              {dialog.title}
            </h2>
            {dialog.description && <p className="feedback-dialog__text">{dialog.description}</p>}
            {isPrompt && (
              <label className="field feedback-dialog__field">
                {dialog.inputLabel && <span className="field__label">{dialog.inputLabel}</span>}
                <input
                  value={promptValue}
                  placeholder={dialog.placeholder}
                  onChange={(event) => setPromptValue(event.target.value)}
                />
              </label>
            )}
            <div className="modal__actions">
              <button type="button" className="btn btn--ghost" onClick={() => settle(cancelResult)}>
                {dialog.cancelLabel ?? 'Batal'}
              </button>
              <button
                type="submit"
                className={`btn ${dialog.tone === 'danger' ? 'btn--danger' : ''}`.trim()}
              >
                {dialog.confirmLabel ?? 'Lanjutkan'}
              </button>
            </div>
          </form>
        )}
      </ModalShell>

      <div className="toast-stack" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast toast--${toast.tone}`}
            role={toast.tone === 'error' ? 'alert' : 'status'}
          >
            <span className="toast__message">{toast.message}</span>
            <button
              type="button"
              className="toast__close"
              aria-label="Tutup notifikasi"
              onClick={() => dismissToast(toast.id)}
            >
              <Icon name="close" size={14} />
            </button>
          </div>
        ))}
      </div>
    </FeedbackContext.Provider>
  )
}

export default FeedbackProvider
