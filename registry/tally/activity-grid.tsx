import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { extent } from './tally-motion'
import './tally.css'
import './activity-grid.css'

export interface ActivityDay {
  /** ISO date, "2026-03-04". */
  date: string
  value: number
}

export interface ActivityGridProps {
  data: ActivityDay[]
  /** Names the grid, e.g. "Commits in the last 6 months". */
  label: string
  /** The last day shown. Defaults to the latest date in `data`. */
  end?: string
  /** How many weeks to show. */
  weeks?: number
  /** 0 for Sunday, 1 for Monday. */
  weekStart?: 0 | 1
  /** What one unit is called, as [one, many]. */
  unit?: [string, string]
  locale?: string
  /** Show the less-to-more key. */
  legend?: boolean
  className?: string
}

const DAY = 86400000
const toUtc = (iso: string) => Date.parse(`${iso.slice(0, 10)}T00:00:00Z`)
const toIso = (t: number) => new Date(t).toISOString().slice(0, 10)

/** Splits values into 0 (none) to 4 (most), by quarters of the largest value. */
export function levelOf(value: number, max: number): number {
  if (value <= 0 || max <= 0) return 0
  return Math.min(4, Math.ceil((value / max) * 4))
}

export interface Cell {
  date: string
  value: number
  level: number
  inRange: boolean
}

/** Builds the 7 x weeks matrix, rows are weekdays. Exported for tests. */
export function buildGrid(data: ActivityDay[], weeks: number, weekStart: 0 | 1, end?: string): Cell[][] {
  const byDate = new Map<string, number>()
  for (const d of data) byDate.set(d.date.slice(0, 10), (byDate.get(d.date.slice(0, 10)) ?? 0) + d.value)
  const last = end ? toUtc(end) : data.length ? extent(data.map((d) => toUtc(d.date)))[1] : toUtc(toIso(Date.now()))
  const lastCol = last - (((new Date(last).getUTCDay() - weekStart + 7) % 7) * DAY)
  const first = lastCol - (weeks - 1) * 7 * DAY
  const max = Math.max(0, extent(byDate.values())[1])
  const rows: Cell[][] = Array.from({ length: 7 }, () => [])
  for (let w = 0; w < weeks; w++) {
    for (let r = 0; r < 7; r++) {
      const t = first + (w * 7 + r) * DAY
      const date = toIso(t)
      const value = byDate.get(date) ?? 0
      rows[r].push({ date, value, level: levelOf(value, max), inRange: t <= last })
    }
  }
  return rows
}

/**
 * A calendar heatmap that is a real ARIA grid: one Tab stop, arrow keys move
 * between days, and every day reads as a sentence.
 */
export function ActivityGrid({
  data,
  label,
  end,
  weeks = 26,
  weekStart = 1,
  unit = ['contribution', 'contributions'],
  locale,
  legend = true,
  className,
}: ActivityGridProps) {
  const rows = useMemo(() => buildGrid(data, weeks, weekStart, end), [data, weeks, weekStart, end])
  const lastCol = weeks - 1
  const lastRow = rows.findLastIndex((row) => row[lastCol].inRange)
  const [pos, setPos] = useState<[number, number] | null>(null)
  const [show, setShow] = useState(false)
  const at = pos ?? [lastRow, lastCol]
  const refs = useRef(new Map<string, HTMLDivElement>())

  const dayFmt = useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
    [locale],
  )
  const weekdayFmt = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }), [locale])
  const weekdayShort = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }), [locale])
  const monthFmt = useMemo(() => new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' }), [locale])
  const numFmt = useMemo(() => new Intl.NumberFormat(locale), [locale])

  const describe = (c: Cell) =>
    `${c.value === 0 ? 'No' : numFmt.format(c.value)} ${c.value === 1 ? unit[0] : unit[1]} on ${dayFmt.format(toUtc(c.date))}`

  const months = rows[0].map((c, w) => {
    const d = new Date(toUtc(c.date))
    const prev = w > 0 ? new Date(toUtc(rows[0][w - 1].date)).getUTCMonth() : -1
    return d.getUTCMonth() !== prev && (w > 0 || d.getUTCDate() <= 7) ? monthFmt.format(d) : ''
  })

  const focus = (r: number, w: number) => {
    let row = Math.max(0, Math.min(6, r))
    const col = Math.max(0, Math.min(lastCol, w))
    if (!rows[row][col].inRange) row = lastRow
    setPos([row, col])
    setShow(true)
    refs.current.get(`${row}:${col}`)?.focus()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const [r, w] = at
    const moves: Record<string, [number, number]> = {
      ArrowUp: [r - 1, w],
      ArrowDown: [r + 1, w],
      ArrowLeft: [r, w - 1],
      ArrowRight: [r, w + 1],
      Home: e.ctrlKey ? [0, 0] : [r, 0],
      End: e.ctrlKey ? [lastRow, lastCol] : [r, lastCol],
      PageUp: [r, w - 4],
      PageDown: [r, w + 4],
    }
    if (e.key in moves) {
      e.preventDefault()
      focus(...moves[e.key])
    } else if (e.key === 'Escape') {
      setShow(false)
    }
  }

  const active = rows[at[0]][at[1]]
  const style = { '--tally-weeks': weeks } as CSSProperties

  return (
    <div className={['tally-heat', className].filter(Boolean).join(' ')} style={style}>
      <div className="tally-heat__scroll">
        <div className="tally-heat__months" aria-hidden="true">
          {months.map((m, w) => (
            <span key={w}>{m}</span>
          ))}
        </div>
        <div className="tally-heat__grid" role="grid" aria-label={label} onKeyDown={onKeyDown}>
          {rows.map((row, r) => (
            <div key={r} role="row" className="tally-heat__row">
              <div role="rowheader" className="tally-heat__day">
                <span aria-hidden="true">{r % 2 === 1 || r === 6 ? '' : weekdayShort.format(toUtc(row[0].date))}</span>
                <span className="tally-sr-only">{weekdayFmt.format(toUtc(row[0].date))}</span>
              </div>
              {row.map((c, w) => {
                const isActive = r === at[0] && w === at[1]
                if (!c.inRange) return <div key={w} role="gridcell" className="tally-heat__cell tally-heat__cell--empty" />
                return (
                  <div
                    key={w}
                    ref={(el) => {
                      if (el) refs.current.set(`${r}:${w}`, el)
                      else refs.current.delete(`${r}:${w}`)
                    }}
                    role="gridcell"
                    tabIndex={isActive ? 0 : -1}
                    className="tally-heat__cell"
                    data-level={c.level}
                    data-active={isActive && show ? '' : undefined}
                    onFocus={() => {
                      setPos([r, w])
                      setShow(true)
                    }}
                    onBlur={() => setShow(false)}
                    onPointerEnter={() => {
                      setPos([r, w])
                      setShow(true)
                    }}
                    onPointerLeave={() => setShow(false)}
                  >
                    <span className="tally-sr-only">{describe(c)}</span>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="tally-heat__foot">
        <span className="tally-heat__tip" aria-hidden="true">
          {show ? describe(active) : ''}
        </span>
        {legend ? (
          <span className="tally-heat__legend" aria-hidden="true">
            Less
            {[0, 1, 2, 3, 4].map((l) => (
              <span key={l} className="tally-heat__cell" data-level={l} />
            ))}
            More
          </span>
        ) : null}
      </div>
    </div>
  )
}
