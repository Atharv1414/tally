import type { CSSProperties } from 'react'
import { formatNumber, useReducedMotion } from './tally-motion'
import './tally.css'
import './rolling-number.css'

export interface RollingNumberProps {
  /** The number to show. Each digit rolls to its new place when it changes. */
  value: number
  /** Options for Intl.NumberFormat, e.g. `{ style: 'currency', currency: 'EUR' }`. */
  format?: Intl.NumberFormatOptions
  /** BCP 47 locale. Defaults to the browser's. */
  locale?: string
  /** Roll time in ms. Ignored when the user prefers reduced motion. */
  duration?: number
  className?: string
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']

/**
 * A number whose digits roll like an odometer. Screen readers get the plain
 * formatted value once; the rolling columns are hidden from them.
 */
export function RollingNumber({ value, format, locale, duration = 600, className }: RollingNumberProps) {
  const reduced = useReducedMotion()
  const text = formatNumber(value, format, locale)
  const chars = [...text]
  const style = { '--tally-roll-duration': `${reduced ? 0 : duration}ms` } as CSSProperties

  return (
    <span className={['tally-roll', 'tally-num', className].filter(Boolean).join(' ')} style={style}>
      <span className="tally-sr-only">{text}</span>
      <span className="tally-roll__track" aria-hidden="true">
        {chars.map((ch, i) => {
          // Key from the right so units stay in their column when the length changes.
          const key = chars.length - i
          const d = DIGITS.indexOf(ch)
          if (d === -1) {
            return (
              <span key={`s${key}`} className="tally-roll__static">
                {ch}
              </span>
            )
          }
          return (
            <span key={`d${key}`} className="tally-roll__col">
              <span className="tally-roll__reel" style={{ '--tally-digit': d } as CSSProperties}>
                {DIGITS.map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </span>
            </span>
          )
        })}
      </span>
    </span>
  )
}
