import { useId, useMemo, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { extent, formatNumber, useReducedMotion } from './tally-motion'
import './tally.css'
import './sparkline.css'

export interface SparklineProps {
  /** The values, oldest first. */
  data: number[]
  /** What the line shows, e.g. "Sign-ups, last 30 days". Read out to screen readers. */
  label: string
  width?: number
  height?: number
  /** Fill the area under the line. */
  area?: boolean
  /** Let people move along the line with a pointer or the arrow keys. */
  interactive?: boolean
  /** Names each point in the readout, e.g. a date. Defaults to "Point 3 of 30". */
  pointLabel?: (index: number) => string
  format?: Intl.NumberFormatOptions
  locale?: string
  /** Any CSS colour. Defaults to the accent token. */
  color?: string
  /** Draw the line in on first render. Skipped when motion is reduced. */
  animate?: boolean
  className?: string
}

/** One sentence that says what the line does. Exported so you can reuse it. */
export function summarize(data: number[], format?: Intl.NumberFormatOptions, locale?: string): string {
  if (data.length === 0) return 'No data.'
  const f = (n: number) => formatNumber(n, format, locale)
  const first = data[0]
  const last = data[data.length - 1]
  const [min, max] = extent(data)
  if (data.length === 1) return `One value: ${f(last)}.`
  const trend = last > first ? 'rising' : last < first ? 'falling' : 'level'
  return `${data.length} values, ${trend} from ${f(first)} to ${f(last)}. Lowest ${f(min)}, highest ${f(max)}.`
}

export function Sparkline({
  data,
  label,
  width = 120,
  height = 32,
  area = false,
  interactive = false,
  pointLabel,
  format,
  locale,
  color,
  animate = true,
  className,
}: SparklineProps) {
  const reduced = useReducedMotion()
  const summaryId = useId()
  const [active, setActive] = useState<number | null>(null)
  const pad = 2
  const n = data.length
  // Geometry depends only on the data and size, not on the pointer position.
  const { x, y, line, fill } = useMemo(() => {
    const [min, max] = extent(data)
    const span = max - min || 1
    const x = (i: number) => (n <= 1 ? width / 2 : pad + (i / (n - 1)) * (width - pad * 2))
    const y = (v: number) => (max === min ? height / 2 : pad + (1 - (v - min) / span) * (height - pad * 2))
    const line = data.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(2)},${y(v).toFixed(2)}`).join('')
    const fill = n > 1 ? `${line}L${x(n - 1).toFixed(2)},${height}L${x(0).toFixed(2)},${height}Z` : ''
    return { x, y, line, fill }
  }, [data, n, width, height])
  const summary = useMemo(() => summarize(data, format, locale), [data, format, locale])
  const nameOf = (i: number) => (pointLabel ? pointLabel(i) : `Point ${i + 1} of ${n}`)
  const shown = active ?? n - 1
  const readout = n ? `${nameOf(shown)}: ${formatNumber(data[shown], format, locale)}` : ''

  const style = { '--tally-spark': color, width, height } as CSSProperties
  const classes = ['tally-spark', animate && !reduced && 'tally-spark--draw', interactive && 'tally-spark--interactive', className]

  const svg = (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true" focusable="false">
      {area && fill ? <path className="tally-spark__area" d={fill} /> : null}
      {n > 1 ? <path className="tally-spark__line" d={line} pathLength={1} /> : null}
      {n ? <circle className="tally-spark__dot" cx={x(shown)} cy={y(data[shown])} r={2.5} /> : null}
      {interactive && active !== null ? (
        <line className="tally-spark__cursor" x1={x(active)} x2={x(active)} y1={0} y2={height} />
      ) : null}
    </svg>
  )

  if (!interactive || n === 0) {
    return (
      <span className={classes.filter(Boolean).join(' ')} style={style} role="img" aria-label={`${label}. ${summary}`}>
        {svg}
      </span>
    )
  }

  const move = (i: number) => setActive(Math.max(0, Math.min(n - 1, i)))
  const onKeyDown = (e: KeyboardEvent) => {
    const at = active ?? n - 1
    const keys: Record<string, number> = {
      ArrowRight: at + 1,
      ArrowUp: at + 1,
      ArrowLeft: at - 1,
      ArrowDown: at - 1,
      Home: 0,
      End: n - 1,
      PageUp: at + 10,
      PageDown: at - 10,
    }
    if (e.key in keys) {
      e.preventDefault()
      move(keys[e.key])
    } else if (e.key === 'Escape') {
      setActive(null)
    }
  }
  const onPointer = (e: PointerEvent<HTMLSpanElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const ratio = (e.clientX - box.left) / box.width
    move(Math.round(ratio * (n - 1)))
  }

  return (
    <span
      className={classes.filter(Boolean).join(' ')}
      style={style}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-describedby={summaryId}
      aria-valuemin={1}
      aria-valuemax={n}
      aria-valuenow={shown + 1}
      aria-valuetext={readout}
      onKeyDown={onKeyDown}
      onPointerMove={onPointer}
      onPointerDown={onPointer}
      onPointerLeave={() => setActive(null)}
      onBlur={() => setActive(null)}
    >
      {svg}
      <span id={summaryId} className="tally-sr-only">
        {summary}
      </span>
      {active !== null ? (
        <span
          className="tally-spark__tip tally-num"
          aria-hidden="true"
          style={{ left: `${(x(active) / width) * 100}%` }}
        >
          {readout}
        </span>
      ) : null}
    </span>
  )
}
