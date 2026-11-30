interface Props {
  label: string
  value: number
  max: number
  kind: 'dmg' | 'dur'
  suffix?: string
}

/** Labelled horizontal meter, width relative to the category maximum. */
export function Gauge({ label, value, max, kind, suffix = '' }: Props) {
  const pct = Math.max(3, Math.min(100, (value / max) * 100))
  return (
    <div className="g">
      <div className="lb">
        <span>{label}</span>
        <b>
          {value}
          {suffix}
        </b>
      </div>
      <div className={`bar ${kind === 'dmg' ? 'dm' : 'du'}`}>
        <i style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
