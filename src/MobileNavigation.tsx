import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router'
import { BookOpen, Check, ChevronDown, ChevronRight, FileText, X } from 'lucide-react'
import { Link } from './Link'
import './navigation.css'

type SheetProps = {
  title: ReactNode
  label: string
  kind: 'main' | 'pages'
  close: () => void
  children: ReactNode
}

export function NavigationSheet({ title, label, kind, close, children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    const current = dialog.querySelector<HTMLElement>('nav [aria-current]')
    current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    const desktop = matchMedia(kind === 'main' ? '(min-width: 961px)' : '(min-width: 811px)')
    const resize = () => {
      if (desktop.matches) dialog.close()
    }
    desktop.addEventListener('change', resize)
    return () => {
      desktop.removeEventListener('change', resize)
      dialog.close()
    }
  }, [kind])

  // Keep the sheet independent of the desktop sidebar and header styles.
  return createPortal(
    <dialog
      className={'nav-sheet nav-' + kind}
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClose={close}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
        const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>('nav a'))
        const index = links.findIndex((link) => link === document.activeElement)
        let next = event.key === 'ArrowUp' ? index - 1 : index + 1
        if (event.key === 'Home') next = 0
        if (event.key === 'End' || (index === -1 && event.key === 'ArrowUp')) next = links.length - 1
        event.preventDefault()
        links[next]?.focus()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget || (event.target as Element).closest('a')) close()
      }}
    >
      <div className="sheet-heading">
        {title}
        <button className="sheet-close" aria-label="Close menu" onClick={close}>
          <X size={21} />
        </button>
      </div>
      <div className="sheet-scroll">{children}</div>
    </dialog>,
    document.body,
  )
}

type Page = { path: string; label: string; group?: string }
type PickerProps = {
  items: Page[]
  value: string
  label: 'Documentation' | 'Company and legal'
  state?: { model: string }
}

export function PagePicker({ items, value, label, state }: PickerProps) {
  const [open, setOpen] = useState(false)
  const { key } = useLocation()
  useLayoutEffect(() => setOpen(false), [key])
  const Icon = label === 'Documentation' ? BookOpen : FileText
  const selected = items.find((item) => item.path === value)!
  return (
    <>
      <button
        className="page-picker"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={label + ', ' + selected.label}
        onClick={() => setOpen(true)}
      >
        <Icon size={18} />
        <span>{selected.label}</span>
        <ChevronDown size={18} />
      </button>
      {open && (
        <NavigationSheet
          kind="pages"
          label={label}
          title={<h2>{label}</h2>}
          close={() => setOpen(false)}
        >
          <nav aria-label={label}>
            {items.map(({ path, label, group }, i) => (
              <div key={path}>
                {group && group !== items[i - 1]?.group && <h3>{group}</h3>}
                <Link to={path} state={state} aria-current={path === value ? 'page' : undefined}>
                  {label}
                  {path === value ? <Check size={18} /> : <ChevronRight size={16} />}
                </Link>
              </div>
            ))}
          </nav>
        </NavigationSheet>
      )}
    </>
  )
}
