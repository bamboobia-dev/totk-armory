import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { ItemImage } from './ItemImage'

export interface ComboOption {
  value: string
  label: string
  /** Right-aligned detail, e.g. "+55". */
  detail?: string
  /** Small text under the label, e.g. "bone". */
  sub?: string
  group?: string
  /** English name for the Compendium picture; omit to always show the fallback icon. */
  imageName?: string
  fallback: string
}

interface Props {
  id: string
  label: string
  value: string
  options: ComboOption[]
  onChange: (value: string) => void
  placeholder: string
  noResults: string
  /** Extra element on the label row (e.g. a wiki link). */
  aside?: React.ReactNode
}

/** Searchable select with pictures and keyboard support (↑ ↓ Enter Esc). */
export function Combobox({ id, label, value, options, onChange, placeholder, noResults, aside }: Props) {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const selected = options.find((o) => o.value === value)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? options.filter((o) => o.label.toLowerCase().includes(q) || o.sub?.toLowerCase().includes(q)) : options
  }, [options, query])

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const choose = (o: ComboOption) => {
    onChange(o.value)
    setOpen(false)
    setQuery('')
  }

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (!open) setOpen(true)
      setActive((a) => Math.min(a + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === 'Enter' && open && filtered[active]) {
      e.preventDefault()
      choose(filtered[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
      setQuery('')
    }
  }

  let lastGroup: string | undefined
  return (
    <div className="combo" ref={root}>
      <div className="lrow">
        <label htmlFor={id}>{label}</label>
        {aside}
      </div>
      <div className="combo-field">
        {selected && !open && (
          <span className="combo-pic">
            <ItemImage key={selected.value} name={selected.imageName ?? ''} fallback={selected.fallback} disabled={!selected.imageName} />
          </span>
        )}
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          placeholder={open ? placeholder : ''}
          value={open ? query : selected ? `${selected.label}${selected.detail ? ` · ${selected.detail}` : ''}` : ''}
          onFocus={() => {
            setOpen(true)
            setActive(Math.max(0, filtered.findIndex((o) => o.value === value)))
          }}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
            setActive(0)
          }}
          onKeyDown={onKey}
          className={selected && !open ? 'with-pic' : ''}
        />
        <span className="combo-caret" aria-hidden="true">
          ▾
        </span>
      </div>
      {open && (
        <ul className="combo-list" id={listId} role="listbox" ref={listRef}>
          {filtered.length === 0 && <li className="combo-empty">{noResults}</li>}
          {filtered.map((o, i) => {
            const header = o.group && o.group !== lastGroup ? o.group : undefined
            lastGroup = o.group
            return (
              <li key={o.value} role="presentation">
                {header && <div className="combo-group">{header}</div>}
                <div
                  role="option"
                  data-i={i}
                  aria-selected={o.value === value}
                  className={`combo-opt${i === active ? ' active' : ''}`}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    choose(o)
                  }}
                >
                  <span className="combo-pic">
                    <ItemImage name={o.imageName ?? ''} fallback={o.fallback} disabled={!o.imageName} />
                  </span>
                  <span className="combo-text">
                    {o.label}
                    {o.sub && <small>{o.sub}</small>}
                  </span>
                  {o.detail && <span className="combo-detail">{o.detail}</span>}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
