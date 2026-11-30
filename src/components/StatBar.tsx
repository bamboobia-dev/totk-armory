interface Props {
  value: number
  max: number
  kind: 'dmg' | 'dur'
}

/** Thin meter; width relative to the category maximum. */
export function StatBar({ value, max, kind }: Props) {
  const pct = Math.max(3, Math.min(100, (value / max) * 100))
  return (
    <div className={`bar ${kind === 'dmg' ? 'dm' : 'du'}`} aria-hidden="true">
      <i style={{ width: `${pct}%` }} />
    </div>
  )
}
