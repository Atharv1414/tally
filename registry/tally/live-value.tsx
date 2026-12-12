import { useEffect, useRef, useState } from 'react'
import { formatNumber } from './tally-motion'
import './tally.css'
import './live-value.css'

export interface LiveValueProps {
  value: number
  /** What the value is, e.g. "Active users". Used in announcements. */
  label: string
  format?: Intl.NumberFormatOptions
  locale?: string
  /** Tell screen readers about changes. "off" keeps it silent. */
  announce?: 'polite' | 'off'
  /** At most one announcement per this many ms, so fast feeds do not flood. */
  announceEvery?: number
  /** Which direction is good news. Sets the flash colour. */
  goodWhen?: 'up' | 'down'
  /** Show the label next to the value. */
  showLabel?: boolean
  className?: string
}

/**
 * A value from a live feed. It flashes briefly when it moves (a still
 * marker when motion is reduced) and announces changes at a calm pace.
 */
export function LiveValue({
  value,
  label,
  format,
  locale,
  announce = 'polite',
  announceEvery = 10000,
  goodWhen = 'up',
  showLabel = true,
  className,
}: LiveValueProps) {
  const [prev, setPrev] = useState(value)
  const [dir, setDir] = useState<'up' | 'down' | null>(null)
  const [tick, setTick] = useState(0)
  if (value !== prev) {
    setPrev(value)
    setDir(value > prev ? 'up' : 'down')
    setTick((t) => t + 1)
  }

  const text = formatNumber(value, format, locale)
  const [spoken, setSpoken] = useState('')
  const lastSpoke = useRef(0)
  useEffect(() => {
    if (announce === 'off' || tick === 0) return
    const wait = Math.max(0, lastSpoke.current + announceEvery - Date.now())
    const id = setTimeout(() => {
      lastSpoke.current = Date.now()
      setSpoken(`${label} ${dir === 'up' ? 'rose' : 'fell'} to ${text}`)
    }, wait)
    return () => clearTimeout(id)
  }, [tick, text, label, dir, announce, announceEvery])

  const tone = dir === null ? 'neutral' : dir === goodWhen ? 'good' : 'bad'

  return (
    <span className={['tally-live', `tally-live--${tone}`, className].filter(Boolean).join(' ')} data-dir={dir ?? 'none'}>
      {showLabel ? <span className="tally-live__label">{label}</span> : <span className="tally-sr-only">{label}</span>}
      <span key={tick} className={['tally-live__value', 'tally-num', tick > 0 && 'tally-live__value--flash'].filter(Boolean).join(' ')}>
        {text}
      </span>
      {dir ? (
        <svg className="tally-live__mark" viewBox="0 0 10 10" width="10" height="10" aria-hidden="true" focusable="false">
          <path d={dir === 'up' ? 'M5 2 9 8H1z' : 'M5 8 1 2h8z'} />
        </svg>
      ) : null}
      {announce === 'off' ? null : (
        <span className="tally-sr-only" aria-live="polite" aria-atomic="true">
          {spoken}
        </span>
      )}
    </span>
  )
}
