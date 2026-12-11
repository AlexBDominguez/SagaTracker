import { Check, Circle, Clock, SkipForward, type LucideIcon } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { ItemStatus } from '../domain/types'

const options: { status: ItemStatus; label: string; icon: LucideIcon }[] = [
  { status: 'pending', label: 'Pendiente', icon: Circle },
  { status: 'in_progress', label: 'En curso', icon: Clock },
  { status: 'done', label: 'Terminado', icon: Check },
  { status: 'skipped', label: 'Saltar', icon: SkipForward },
]

interface StatusMenuProps {
  anchor: DOMRect
  title: string
  current: ItemStatus
  onSelect: (status: ItemStatus) => void
  onClose: () => void
}

const GAP = 8
const MARGIN = 8

/** Small popover next to a cover to change its status. */
export function StatusMenu({ anchor, title, current, onSelect, onClose }: StatusMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<{ top: number; left: number }>()

  // Place below the cover (or above if there's no room), clamped to the viewport.
  useLayoutEffect(() => {
    const menu = menuRef.current
    if (!menu) return
    const { width, height } = menu.getBoundingClientRect()
    let top = anchor.bottom + GAP
    if (top + height > window.innerHeight - MARGIN) top = Math.max(MARGIN, anchor.top - GAP - height)
    const centered = anchor.left + anchor.width / 2 - width / 2
    const left = Math.min(Math.max(MARGIN, centered), window.innerWidth - width - MARGIN)
    setPosition({ top, left })
  }, [anchor])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onClose)
    window.addEventListener('scroll', onClose, true)
    menuRef.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus({ preventScroll: true })
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onClose)
      window.removeEventListener('scroll', onClose, true)
    }
  }, [onClose])

  return createPortal(
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} aria-hidden />
      <div
        ref={menuRef}
        role="menu"
        aria-label={`Estado de ${title}`}
        className="glass fixed z-50 w-48 rounded-xl border border-border p-1.5 shadow-2xl shadow-black/60 transition-opacity duration-150"
        style={position ? { top: position.top, left: position.left } : { top: 0, left: 0, opacity: 0 }}
      >
        <p className="truncate px-2.5 pb-1.5 pt-1 text-xs font-semibold text-muted">{title}</p>
        {options.map(({ status, label, icon: Icon }) => {
          const active = status === current
          return (
            <button
              key={status}
              type="button"
              role="menuitemradio"
              aria-checked={active}
              onClick={() => onSelect(status)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors focus-visible:outline-none ${
                active ? 'bg-accent/15 text-accent' : 'hover:bg-surface-2 focus-visible:bg-surface-2'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          )
        })}
      </div>
    </>,
    document.body,
  )
}
