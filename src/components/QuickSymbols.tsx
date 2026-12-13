import { useEffect, useRef, useState } from 'react'
import { Stars, ChevronDown, ChevronRight } from 'lucide-react'
import { symbols } from '../core/catalog'
import type { Library } from '../core/library'
export function QuickSymbols({
  library,
  insert,
  openLibrary,
  focusEditor,
}: {
  library: Library
  insert: (s: string) => void
  openLibrary: () => void
  focusEditor: () => void
}) {
  const [open, setOpen] = useState(false)
  const container = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null)
  const tested = symbols.filter(
    (s) => s.status === 'Community-tested' || s.status === 'Verified',
  )
  const values = [
    ...new Set([
      ...library.favorites
        .filter((k) => k.startsWith('symbol:'))
        .map((k) => k.slice(7)),
      ...library.recentSymbols,
      '☆',
      '♡',
      '✿',
      '♪',
      '☀',
      '★',
      '♥',
      '☁',
      '♫',
      '◆',
      '◇',
      '→',
      ...tested.map((s) => s.value),
    ]),
  ]
  const picks = values
    .map((v) => tested.find((s) => s.value === v))
    .filter((s) => s !== undefined)
    .slice(0, 12)
  useEffect(() => {
    if (!open) return
    container.current
      ?.querySelector<HTMLButtonElement>('.quick-grid button')
      ?.focus()
    const outside = (e: PointerEvent) => {
      if (!container.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    const focusOutside = (e: FocusEvent) => {
      if (
        e.target !== document.body &&
        !container.current?.contains(e.target as Node)
      )
        setOpen(false)
    }
    document.addEventListener('focusin', focusOutside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', focusOutside)
    }
  }, [open])
  return (
    <div
      className="quick-symbols"
      ref={container}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.preventDefault()
          setOpen(false)
          trigger.current?.focus()
        }
      }}
    >
      <button
        className="symbol-trigger"
        ref={trigger}
        type="button"
        title="Insert a symbol at the cursor"
        aria-expanded={open}
        aria-controls={open ? 'quick-symbol-panel' : undefined}
        onClick={() => setOpen(!open)}
      >
        <Stars size={16} />
        Symbols
        <ChevronDown size={12} />
      </button>
      {open && (
        <section
          id="quick-symbol-panel"
          className="symbol-popover"
          onMouseDown={(e) => e.preventDefault()}
          aria-label="Quick symbols"
        >
          <div className="quick-grid">
            {picks.map((s) => (
              <button
                key={s.value}
                className={
                  Array.from(s.value).length > 1 ? 'symbol-sequence' : undefined
                }
                title={s.name}
                aria-label={'Insert ' + s.name}
                onClick={() => {
                  insert(s.value)
                  setOpen(false)
                  focusEditor()
                }}
              >
                {s.value}
              </button>
            ))}
          </div>
          <button
            className="text-btn"
            onClick={() => {
              setOpen(false)
              openLibrary()
            }}
          >
            All symbols <ChevronRight size={13} />
          </button>
        </section>
      )}
    </div>
  )
}
