import type { CSSProperties, ReactNode } from 'react'
import { extent, formatNumber, useReducedMotion } from './tally-motion'
import './tally.css'
import './bar-list.css'

export interface BarListItem {
  label: ReactNode
  value: number
  /** Makes the label a link. */
  href?: string
  /** A stable key. Defaults to the label when it is a string. */
  id?: string
}

export interface BarListProps {
  items: BarListItem[]
  /** Names the list for screen readers, e.g. "Top pages by visits". */
  label: string
  format?: Intl.NumberFormatOptions
  locale?: string
  /** The value a full bar stands for. Defaults to the largest value. */
  max?: number
  /** Sort largest first. */
  sort?: boolean
  /** Show at most this many rows. */
  limit?: number
  color?: string
  className?: string
}

/** A ranked list with a bar behind each row. It stays a real list with real numbers. */
export function BarList({ items, label, format, locale, max, sort = true, limit, color, className }: BarListProps) {
  const reduced = useReducedMotion()
  const rows = (sort ? [...items].sort((a, b) => b.value - a.value) : items).slice(0, limit ?? items.length)
  const top = max ?? Math.max(0, extent(rows.map((r) => r.value))[1])
  const style = { '--tally-bars': color } as CSSProperties

  return (
    <ol
      className={['tally-bars', !reduced && 'tally-bars--grow', className].filter(Boolean).join(' ')}
      style={style}
      aria-label={label}
    >
      {rows.map((row, i) => {
        const ratio = top > 0 ? Math.max(0, Math.min(1, row.value / top)) : 0
        const key = row.id ?? (typeof row.label === 'string' ? row.label : String(i))
        return (
          <li key={key} className="tally-bars__row" style={{ '--tally-bar': ratio, '--tally-i': i } as CSSProperties}>
            <span className="tally-bars__bar" aria-hidden="true" />
            <span className="tally-bars__label">
              {row.href ? <a href={row.href}>{row.label}</a> : row.label}
            </span>
            <span className="tally-bars__value tally-num">{formatNumber(row.value, format, locale)}</span>
          </li>
        )
      })}
    </ol>
  )
}
