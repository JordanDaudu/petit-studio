import { useEffect, useRef, type ReactNode } from 'react'
import { X, Heart, Search } from 'lucide-react'
import type { Caption } from '../core/format'
export function Words({ doc }: { doc: Caption }) {
  return (
    <span className="words">
      {doc.map((r, i) => (
        <span key={i} style={r.color ? { color: r.color } : undefined}>
          {r.text}
        </span>
      ))}
    </span>
  )
}
export function IconButton({
  title,
  children,
  onClick,
  disabled = false,
  active = false,
}: {
  title: string
  children: ReactNode
  onClick: () => void
  disabled?: boolean
  active?: boolean
}) {
  return (
    <button
      type="button"
      className={'icon-button ' + (active ? 'is-active' : '')}
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
export function Favorite({
  name,
  active,
  toggle,
}: {
  name: string
  active: boolean
  toggle: () => void
}) {
  return (
    <button
      type="button"
      className={'favorite ' + (active ? 'on' : '')}
      title={(active ? 'Unfavorite ' : 'Favorite ') + name}
      aria-label={(active ? 'Unfavorite ' : 'Favorite ') + name}
      aria-pressed={active}
      onClick={toggle}
    >
      <Heart size={15} fill={active ? 'currentColor' : 'none'} />
    </button>
  )
}
export function Dialog({
  title,
  children,
  close,
}: {
  title: string
  children: ReactNode
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    d?.showModal()
    return () => d?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const b = ref.current.getBoundingClientRect()
          if (
            e.clientX < b.left ||
            e.clientX > b.right ||
            e.clientY < b.top ||
            e.clientY > b.bottom
          )
            close()
        }
      }}
      aria-labelledby="dialog-title"
    >
      <div className="dialog-head">
        <h2 id="dialog-title">{title}</h2>
        <IconButton title="Close dialog" onClick={close}>
          <X />
        </IconButton>
      </div>
      {children}
    </dialog>
  )
}
export function SearchBox({
  value,
  change,
  label,
}: {
  value: string
  change: (s: string) => void
  label: string
}) {
  return (
    <label className="search">
      <Search size={17} />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  )
}
export function ChipIcon({
  children,
  kind = '',
}: {
  children: ReactNode
  kind?: string
}) {
  return <span className={'chip-icon ' + kind}>{children}</span>
}
export const assetUrl = (s: string) => import.meta.env.BASE_URL + s
export async function copyText(s: string) {
  if (!navigator.clipboard?.writeText)
    throw Error(
      'Clipboard access is unavailable. Select the output and copy manually.',
    )
  await navigator.clipboard.writeText(s)
}
