import type { SVGProps } from 'react'

export type IconName = 'one' | 'two' | 'spear' | 'bow' | 'shield' | 'fuse'

const stroke: SVGProps<SVGSVGElement> = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

/** Original category icons (not in-game art). */
export function Icon({ name }: { name: IconName | string }) {
  switch (name) {
    case 'one':
      return (
        <svg viewBox="0 0 32 32" {...stroke} aria-hidden="true">
          <path d="M22 4l6 0 0 6-14 14-6-6z" fill="var(--teal)" fillOpacity=".25" />
          <path d="M8 18l6 6M5 21l6 6M4 28l3-3" />
        </svg>
      )
    case 'two':
      return (
        <svg viewBox="0 0 32 32" {...stroke} aria-hidden="true">
          <path d="M20 3h9v9L13 28l-9-9z" fill="var(--dmg)" fillOpacity=".22" />
          <path d="M8 15l9 9M3 25l4 4" />
        </svg>
      )
    case 'spear':
      return (
        <svg viewBox="0 0 32 32" {...stroke} aria-hidden="true">
          <path d="M4 28L22 10" />
          <path d="M22 10l2-7 5 5-7 2z" fill="var(--gold)" fillOpacity=".35" />
          <path d="M7 21l4 4" />
        </svg>
      )
    case 'bow':
      return (
        <svg viewBox="0 0 32 32" {...stroke} aria-hidden="true">
          <path d="M8 4c12 3 20 11 20 24" />
          <path d="M8 4L28 28" strokeDasharray="2 2" />
          <path d="M4 16h18M18 12l4 4-4 4" />
        </svg>
      )
    case 'shield':
      return (
        <svg viewBox="0 0 32 32" {...stroke} aria-hidden="true">
          <path d="M16 3l11 4v8c0 7-5 12-11 14C10 27 5 22 5 15V7z" fill="var(--teal)" fillOpacity=".22" />
          <path d="M16 9v14M10 14h12" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 32 32" {...stroke} aria-hidden="true">
          <path d="M5 27L18 14" />
          <path d="M18 14l3-8 5 5-8 3z" fill="var(--gold)" fillOpacity=".4" />
          <path d="M24 20l2 2M27 16h3M20 26l1 3" />
        </svg>
      )
  }
}
