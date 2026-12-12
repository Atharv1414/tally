import type { CSSProperties } from 'react'
import { formatNumber, useReducedMotion } from './tally-motion'
import './tally.css'
import './threshold-meter.css'

export interface ThresholdMeterProps {
  value: number
  min?: number
  max?: number
  /** Values at or below this are "low". */
  low?: number
  /** Values at or above this are "high". */
  high?: number
  /** Which zone is the healthy one. "high" for battery, "low" for CPU load. */
  optimum?: 'low' | 'middle' | 'high'
  /** What is measured, e.g. "CPU load". */
  label: string
  format?: Intl.NumberFormatOptions
  locale?: string
  /** Show the label and value above the bar. */
  showHeader?: boolean
  className?: string
}

export type Zone = 'low' | 'middle' | 'high'

/** Which zone a value falls in. */
export function zoneOf(value: number, low?: number, high?: number): Zone {
  if (low !== undefined && value <= low) return 'low'
  if (high !== undefined && value >= high) return 'high'
  return 'middle'
}

/** Good, fair or poor, from the zone and where the optimum sits (as the HTML meter element does). */
export function healthOf(zone: Zone, optimum: Zone): 'good' | 'fair' | 'poor' {
  if (zone === optimum) return 'good'
  if (optimum === 'middle' || zone === 'middle') return 'fair'
  return 'poor'
}

/**
 * A bar with low and high marks, like the HTML meter element, but styleable.
 * The spoken value names the zone, so people do not have to read colour.
 */
export function ThresholdMeter({
  value,
  min = 0,
  max = 100,
  low,
  high,
  optimum = 'middle',
  label,
  format,
  locale,
  showHeader = true,
  className,
}: ThresholdMeterProps) {
  const reduced = useReducedMotion()
  const clamped = Math.max(min, Math.min(max, value))
  const pos = (v: number) => ((v - min) / (max - min || 1)) * 100
  const zone = zoneOf(clamped, low, high)
  const health = healthOf(zone, optimum)
  const text = formatNumber(clamped, format, locale)
  const spoken = `${text}, ${zone === 'middle' ? 'normal' : zone}${health === 'poor' ? ', needs attention' : ''}`
  const style = { '--tally-meter-fill': pos(clamped) / 100, '--tally-meter-duration': reduced ? '0ms' : undefined } as CSSProperties

  return (
    <div className={['tally-meter', `tally-meter--${health}`, className].filter(Boolean).join(' ')} style={style}>
      {showHeader ? (
        <div className="tally-meter__head" aria-hidden="true">
          <span className="tally-meter__label">{label}</span>
          <span className="tally-meter__value tally-num">{text}</span>
        </div>
      ) : null}
      <div
        className="tally-meter__bar"
        role="meter"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamped}
        aria-valuetext={spoken}
      >
        <div className="tally-meter__fill" />
        {low !== undefined ? <span className="tally-meter__mark" style={{ left: `${pos(low)}%` }} /> : null}
        {high !== undefined ? <span className="tally-meter__mark" style={{ left: `${pos(high)}%` }} /> : null}
      </div>
    </div>
  )
}
