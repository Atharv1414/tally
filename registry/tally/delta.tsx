import { formatNumber } from './tally-motion'
import './tally.css'
import './delta.css'

export interface DeltaProps {
  /** The change as a fraction: 0.124 means up 12.4%. */
  value: number
  /** Which direction is good news. Costs going up is bad, so pass `"down"`. */
  goodWhen?: 'up' | 'down'
  /** Changes smaller than this (as a fraction) count as flat. */
  flatBelow?: number
  /** Intl.NumberFormat options for the number. Defaults to a percent with one decimal. */
  format?: Intl.NumberFormatOptions
  locale?: string
  /** Shown after the number, e.g. "vs last week". */
  period?: string
  className?: string
}

const PERCENT: Intl.NumberFormatOptions = { style: 'percent', maximumFractionDigits: 1 }

/** Reads a change as words, e.g. "up 12.4%". Exported for tests and custom labels. */
export function describeDelta(value: number, format = PERCENT, locale?: string, flatBelow = 0) {
  const dir = Math.abs(value) <= flatBelow ? 'flat' : value > 0 ? 'up' : 'down'
  const amount = formatNumber(Math.abs(value), format, locale)
  return { dir, text: dir === 'flat' ? `no change` : `${dir} ${amount}`, amount } as const
}

/**
 * A change badge. Colour says good or bad, the arrow says direction, and the
 * text says both, so the meaning never rests on colour alone.
 */
export function Delta({ value, goodWhen = 'up', flatBelow = 0, format = PERCENT, locale, period, className }: DeltaProps) {
  const { dir, text, amount } = describeDelta(value, format, locale, flatBelow)
  const tone = dir === 'flat' ? 'neutral' : dir === goodWhen ? 'good' : 'bad'
  return (
    <span className={['tally-delta', `tally-delta--${tone}`, className].filter(Boolean).join(' ')} data-dir={dir}>
      <svg className="tally-delta__icon" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
        {dir === 'flat' ? <path d="M2 6h8" /> : <path d={dir === 'up' ? 'M6 10V2M2.5 5.5 6 2l3.5 3.5' : 'M6 2v8M2.5 6.5 6 10l3.5-3.5'} />}
      </svg>
      <span aria-hidden="true" className="tally-num">
        {dir === 'flat' ? formatNumber(0, format, locale) : amount}
      </span>
      <span className="tally-sr-only">{text}</span>
      {period ? <span className="tally-delta__period">{period}</span> : null}
    </span>
  )
}
