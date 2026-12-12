import { useId, useState, type CSSProperties } from 'react'
import { formatNumber, useReducedMotion } from './tally-motion'
import './tally.css'
import './split-bar.css'

export interface SplitSegment {
  label: string
  value: number
  /** Any CSS colour. Defaults to the Tally palette in order. */
  color?: string
}

export interface SplitBarProps {
  segments: SplitSegment[]
  /** Names the breakdown, e.g. "Traffic by device". */
  label: string
  format?: Intl.NumberFormatOptions
  locale?: string
  /** Show each share as a percent in the legend. */
  showPercent?: boolean
  /** Show the legend. Turn off only if you label the parts somewhere else. */
  legend?: boolean
  className?: string
}

/**
 * One bar split into parts, with a legend that carries the numbers. The bar
 * is decoration; the legend is a list, so the data reads without it.
 */
export function SplitBar({ segments, label, format, locale, showPercent = true, legend = true, className }: SplitBarProps) {
  const reduced = useReducedMotion()
  const titleId = useId()
  const [hover, setHover] = useState<number | null>(null)
  const total = segments.reduce((s, x) => s + Math.max(0, x.value), 0)
  const colorOf = (i: number, s: SplitSegment) => s.color ?? `var(--tally-c${(i % 5) + 1})`
  const pct = (v: number) => formatNumber(total ? v / total : 0, { style: 'percent', maximumFractionDigits: 0 }, locale)
  const summary = segments.map((s) => `${s.label} ${pct(s.value)}`).join(', ')

  return (
    <figure
      className={['tally-split', !reduced && 'tally-split--grow', hover !== null && 'tally-split--hover', className]
        .filter(Boolean)
        .join(' ')}
      aria-labelledby={titleId}
      onPointerLeave={() => setHover(null)}
    >
      <figcaption id={titleId} className="tally-sr-only">
        {label}
      </figcaption>
      <div className="tally-split__bar" role={legend ? undefined : 'img'} aria-label={legend ? undefined : `${label}: ${summary}`} aria-hidden={legend ? true : undefined}>
        {segments.map((s, i) => (
          <span
            key={s.label}
            className="tally-split__seg"
            data-on={hover === i ? '' : undefined}
            style={{ flexGrow: Math.max(0, s.value), background: colorOf(i, s), '--tally-i': i } as CSSProperties}
            onPointerEnter={() => setHover(i)}
          />
        ))}
      </div>
      {legend ? (
        <ul className="tally-split__legend">
          {segments.map((s, i) => (
            <li
              key={s.label}
              className="tally-split__item"
              data-on={hover === i ? '' : undefined}
              onPointerEnter={() => setHover(i)}
            >
              <span className="tally-split__swatch" style={{ background: colorOf(i, s) }} aria-hidden="true" />
              <span className="tally-split__name">{s.label}</span>
              <span className="tally-split__value tally-num">{formatNumber(s.value, format, locale)}</span>
              {showPercent ? <span className="tally-split__pct tally-num">{pct(s.value)}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </figure>
  )
}
