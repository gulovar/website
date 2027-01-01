import { Link } from 'react-router'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, Copy, X } from 'lucide-react'

export const betaSignup = 'mailto:beta@gulovar.com?subject=Gulovar%20closed%20beta%20access'

export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Gulovar home">
      <img src="/gulovar.svg" width="54" height="54" alt="" />
      Gulovar
    </Link>
  )
}

// A long code in groups, so it is easy to read and compare.
export function Code({ value }: { value: string }) {
  return (
    <code className="code">
      {value.match(/[^-]+-?/g)?.map((group, i) => (
        <span key={i}>{group}</span>
      ))}
    </code>
  )
}

export function CopyButton({ value, label = 'Copy' }: { value: string; label?: string }) {
  const [state, set] = useState('')
  useEffect(() => {
    if (state) {
      const t = setTimeout(() => set(''), 2200)
      return () => clearTimeout(t)
    }
  }, [state])
  return (
    <button
      type="button"
      className="copy"
      aria-label={state || label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          set('Copied')
        } catch {
          set('Select text to copy')
        }
      }}
    >
      {state === 'Copied' ? <Check size={17} /> : <Copy size={17} />}
      <span aria-live="polite">{state || label}</span>
    </button>
  )
}

export function Modal({
  children,
  close,
  className,
}: {
  children: ReactNode
  close: () => void
  className?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-initial-focus]')?.focus()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className={className}
      aria-labelledby="modal-heading"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modal-body">
        <button className="close" aria-label="Close dialog" onClick={close}>
          <X size={21} />
        </button>
        {children}
      </div>
    </dialog>
  )
}
