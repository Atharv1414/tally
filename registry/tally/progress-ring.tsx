import type { CSSProperties, ReactNode } from 'react'
import { formatNumber, useReducedMotion } from './tally-motion'
import './tally.css'
import './progress-ring.css'

export interface ProgressRingProps {
  value: number
  max?: number
  /** What is being measured, e.g. "Storage used". Required for screen readers. */
  label: string
  size?: number
  thickness?: number
  /** Show the percentage in the middle. */
  showValue?: boolean
  /** Replace the middle text, e.g. "3 of 5". */
  children?: ReactNode
  /** Override the spoken value, e.g. "3 of 5 steps done". */
  valueText?: string
  color?: string
  locale?: string
  className?: string
}

/** A circular progress indicator with a real progressbar role and spoken value. */
export function ProgressRing({
  value,
  max = 100,
  label,
  size = 64,
  thickness = 6,
  showValue = true,
  children,
  valueText,
  color,
  locale,
  className,
}: ProgressRingProps) {
  const reduced = useReducedMotion()
  const clamped = Math.max(0, Math.min(max, value))
  const ratio = max > 0 ? clamped / max : 0
  const pct = formatNumber(ratio, { style: 'percent', maximumFractionDigits: 0 }, locale)
  const r = (size - thickness) / 2
  const style = {
    '--tally-ring': color,
    '--tally-ring-size': `${size}px`,
    '--tally-ring-duration': reduced ? '0ms' : undefined,
  } as CSSProperties

  return (
    <span
      className={['tally-ring', className].filter(Boolean).join(' ')}
      style={style}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={clamped}
      aria-valuetext={valueText ?? pct}
    >
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true" focusable="false">
        <circle className="tally-ring__track" cx={size / 2} cy={size / 2} r={r} strokeWidth={thickness} />
        <circle
          className="tally-ring__bar"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={thickness}
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={100 - ratio * 100}
        />
      </svg>
      {children || showValue ? (
        <span className="tally-ring__center tally-num" aria-hidden="true">
          {children ?? pct}
        </span>
      ) : null}
    </span>
  )
}
