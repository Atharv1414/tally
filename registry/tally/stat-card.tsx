import { useId, type ReactNode } from 'react'
import { Delta } from './delta'
import { RollingNumber } from './rolling-number'
import { Sparkline } from './sparkline'
import './tally.css'
import './stat-card.css'

export interface StatCardProps {
  /** What the number measures, e.g. "Monthly revenue". */
  label: string
  value: number
  format?: Intl.NumberFormatOptions
  locale?: string
  /** Change since the last period, as a fraction (0.08 = 8%). */
  delta?: number
  /** Which way is good for this number. */
  goodWhen?: 'up' | 'down'
  /** e.g. "vs last month". */
  period?: string
  /** Recent values for a small trend line. */
  trend?: number[]
  /** A short note under the number. */
  footnote?: ReactNode
  className?: string
}

/** A headline number with its change and trend, grouped under its label. */
export function StatCard({
  label,
  value,
  format,
  locale,
  delta,
  goodWhen = 'up',
  period,
  trend,
  footnote,
  className,
}: StatCardProps) {
  const labelId = useId()
  return (
    <div className={['tally-stat', className].filter(Boolean).join(' ')} role="group" aria-labelledby={labelId}>
      <div id={labelId} className="tally-stat__label">
        {label}
      </div>
      <div className="tally-stat__row">
        <RollingNumber className="tally-stat__value" value={value} format={format} locale={locale} />
        {trend && trend.length > 1 ? (
          <Sparkline className="tally-stat__trend" data={trend} label={`${label} trend`} area width={96} height={32} />
        ) : null}
      </div>
      {delta !== undefined || footnote ? (
        <div className="tally-stat__meta">
          {delta !== undefined ? <Delta value={delta} goodWhen={goodWhen} period={period} locale={locale} /> : null}
          {footnote ? <span className="tally-stat__note">{footnote}</span> : null}
        </div>
      ) : null}
    </div>
  )
}
