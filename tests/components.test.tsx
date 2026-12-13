import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ActivityGrid, buildGrid, levelOf } from '../registry/tally/activity-grid'
import { BarList } from '../registry/tally/bar-list'
import { Delta, describeDelta } from '../registry/tally/delta'
import { LiveValue } from '../registry/tally/live-value'
import { ProgressRing } from '../registry/tally/progress-ring'
import { RollingNumber } from '../registry/tally/rolling-number'
import { Sparkline, summarize } from '../registry/tally/sparkline'
import { SplitBar } from '../registry/tally/split-bar'
import { StatCard } from '../registry/tally/stat-card'
import { ThresholdMeter, healthOf, zoneOf } from '../registry/tally/threshold-meter'
import { setReducedMotion } from './setup'

describe('RollingNumber', () => {
  it('gives screen readers the formatted value once and hides the reels', () => {
    const { container } = render(<RollingNumber value={12345.6} locale="en-US" format={{ maximumFractionDigits: 1 }} />)
    expect(container.querySelector('.tally-sr-only')).toHaveTextContent('12,345.6')
    expect(container.querySelector('.tally-roll__track')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelectorAll('.tally-roll__col')).toHaveLength(6)
  })

  it('places each reel on its digit', () => {
    const { container } = render(<RollingNumber value={407} />)
    const reels = [...container.querySelectorAll<HTMLElement>('.tally-roll__reel')]
    expect(reels.map((r) => r.style.getPropertyValue('--tally-digit'))).toEqual(['4', '0', '7'])
  })

  it('sets the roll time to zero when motion is reduced', () => {
    setReducedMotion(true)
    const { container } = render(<RollingNumber value={5} duration={900} />)
    expect((container.firstChild as HTMLElement).style.getPropertyValue('--tally-roll-duration')).toBe('0ms')
  })
})

describe('Delta', () => {
  it('describes direction in words', () => {
    expect(describeDelta(0.124, undefined, 'en-US').text).toBe('up 12.4%')
    expect(describeDelta(-0.05, undefined, 'en-US').text).toBe('down 5%')
    expect(describeDelta(0.001, undefined, 'en-US', 0.005).text).toBe('no change')
  })

  it('marks a fall in costs as good news', () => {
    const { container } = render(<Delta value={-0.08} goodWhen="down" locale="en-US" period="vs last month" />)
    expect(container.firstChild).toHaveClass('tally-delta--good')
    expect(container).toHaveTextContent('down 8%')
    expect(container).toHaveTextContent('vs last month')
  })
})

describe('Sparkline', () => {
  it('summarises the line for screen readers', () => {
    render(<Sparkline data={[3, 5, 4, 9]} label="Sign-ups" />)
    expect(screen.getByRole('img')).toHaveAccessibleName(
      'Sign-ups. 4 values, rising from 3 to 9. Lowest 3, highest 9.',
    )
  })

  it('handles empty and single-value data', () => {
    expect(summarize([])).toBe('No data.')
    expect(summarize([7])).toBe('One value: 7.')
    render(<Sparkline data={[]} label="Empty" />)
    expect(screen.getByRole('img')).toHaveAccessibleName('Empty. No data.')
  })

  it('moves between points with the keyboard when interactive', async () => {
    const user = userEvent.setup()
    render(<Sparkline data={[1, 2, 3, 4]} label="Load" interactive pointLabel={(i) => `Day ${i + 1}`} />)
    const slider = screen.getByRole('slider', { name: 'Load' })
    expect(slider).toHaveAttribute('aria-valuetext', 'Day 4: 4')
    await user.tab()
    expect(slider).toHaveFocus()
    await user.keyboard('{Home}')
    expect(slider).toHaveAttribute('aria-valuetext', 'Day 1: 1')
    await user.keyboard('{ArrowRight}{ArrowRight}')
    expect(slider).toHaveAttribute('aria-valuenow', '3')
    await user.keyboard('{End}{ArrowRight}')
    expect(slider).toHaveAttribute('aria-valuenow', '4')
    expect(slider).toHaveAccessibleDescription('4 values, rising from 1 to 4. Lowest 1, highest 4.')
  })

  it('skips the draw-in animation when motion is reduced', () => {
    setReducedMotion(true)
    render(<Sparkline data={[1, 2]} label="x" />)
    expect(screen.getByRole('img')).not.toHaveClass('tally-spark--draw')
  })
})

describe('StatCard', () => {
  it('groups the number, change and trend under its label', () => {
    render(<StatCard label="Revenue" value={48200} format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }} locale="en-US" delta={0.08} period="vs last month" trend={[1, 2, 3]} />)
    const card = screen.getByRole('group', { name: 'Revenue' })
    expect(card).toHaveTextContent('$48,200')
    expect(card).toHaveTextContent('up 8%')
    expect(within(card).getByRole('img')).toHaveAccessibleName(/^Revenue trend\./)
  })
})

describe('ProgressRing', () => {
  it('is a progressbar with a spoken percent', () => {
    render(<ProgressRing value={30} max={40} label="Upload" locale="en-US" />)
    const bar = screen.getByRole('progressbar', { name: 'Upload' })
    expect(bar).toHaveAttribute('aria-valuenow', '30')
    expect(bar).toHaveAttribute('aria-valuetext', '75%')
  })

  it('clamps out-of-range values', () => {
    render(<ProgressRing value={140} label="Over" />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
  })
})

describe('ThresholdMeter', () => {
  it('works out zones and health like the HTML meter element', () => {
    expect(zoneOf(10, 20, 80)).toBe('low')
    expect(zoneOf(50, 20, 80)).toBe('middle')
    expect(zoneOf(90, 20, 80)).toBe('high')
    expect(healthOf('high', 'low')).toBe('poor')
    expect(healthOf('middle', 'low')).toBe('fair')
    expect(healthOf('low', 'low')).toBe('good')
  })

  it('names the zone in the spoken value', () => {
    render(<ThresholdMeter label="CPU load" value={92} low={40} high={80} optimum="low" format={{ style: 'unit', unit: 'percent' }} locale="en-US" />)
    const meter = screen.getByRole('meter', { name: 'CPU load' })
    expect(meter).toHaveAttribute('aria-valuetext', '92%, high, needs attention')
  })
})

describe('BarList', () => {
  it('renders a sorted, labelled list with visible numbers', () => {
    render(<BarList label="Top pages" locale="en-US" items={[{ label: '/b', value: 10 }, { label: '/a', value: 1200, href: '/a' }]} />)
    const list = screen.getByRole('list', { name: 'Top pages' })
    const items = within(list).getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('/a1,200')
    expect(within(items[0]).getByRole('link', { name: '/a' })).toHaveAttribute('href', '/a')
    expect((items[1] as HTMLElement).style.getPropertyValue('--tally-bar')).toBe(String(10 / 1200))
  })

  it('respects limit and keeps order when sort is off', () => {
    render(<BarList label="x" sort={false} limit={2} items={[{ label: 'a', value: 1 }, { label: 'b', value: 5 }, { label: 'c', value: 9 }]} />)
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['a1', 'b5'])
  })
})

describe('ActivityGrid', () => {
  it('buckets values into five levels', () => {
    expect([0, 1, 25, 26, 100].map((v) => levelOf(v, 100))).toEqual([0, 1, 1, 2, 4])
  })

  it('lays out weekdays as rows ending on the last date', () => {
    // 2026-03-04 is a Wednesday.
    const rows = buildGrid([{ date: '2026-03-04', value: 2 }], 2, 1)
    expect(rows).toHaveLength(7)
    expect(rows[0][1].date).toBe('2026-03-02')
    expect(rows[2][1]).toMatchObject({ date: '2026-03-04', value: 2, level: 4, inRange: true })
    expect(rows[3][1].inRange).toBe(false)
  })

  it('has one tab stop and moves with the arrow keys', async () => {
    const user = userEvent.setup()
    render(
      <ActivityGrid
        label="Commits"
        weeks={3}
        locale="en-GB"
        unit={['commit', 'commits']}
        data={[
          { date: '2026-03-04', value: 1 },
          { date: '2026-03-03', value: 3 },
        ]}
      />,
    )
    const grid = screen.getByRole('grid', { name: 'Commits' })
    expect(within(grid).getAllByRole('row')).toHaveLength(7)
    const tabbable = grid.querySelectorAll('[tabindex="0"]')
    expect(tabbable).toHaveLength(1)
    await user.tab()
    expect(document.activeElement).toHaveTextContent('1 commit on Wednesday, 4 March 2026')
    await user.keyboard('{ArrowUp}')
    expect(document.activeElement).toHaveTextContent('3 commits on Tuesday, 3 March 2026')
    await user.keyboard('{ArrowLeft}')
    expect(document.activeElement).toHaveTextContent('No commits on Tuesday, 24 February 2026')
    // Moving down into the future lands on the last real day.
    await user.keyboard('{End}{ArrowDown}{ArrowDown}')
    expect(document.activeElement).toHaveTextContent('Wednesday, 4 March 2026')
    expect(within(grid).getAllByRole('rowheader')[0]).toHaveTextContent('Monday')
  })
})

describe('LiveValue', () => {
  it('announces changes, at most once per interval', () => {
    vi.useFakeTimers()
    const { rerender, container } = render(<LiveValue label="Users" value={10} announceEvery={5000} />)
    const live = container.querySelector('[aria-live="polite"]')!
    expect(live).toHaveTextContent('')
    rerender(<LiveValue label="Users" value={12} announceEvery={5000} />)
    act(() => vi.advanceTimersByTime(0))
    expect(live).toHaveTextContent('Users rose to 12')
    rerender(<LiveValue label="Users" value={11} announceEvery={5000} />)
    rerender(<LiveValue label="Users" value={9} announceEvery={5000} />)
    act(() => vi.advanceTimersByTime(1000))
    expect(live).toHaveTextContent('Users rose to 12')
    act(() => vi.advanceTimersByTime(4000))
    expect(live).toHaveTextContent('Users fell to 9')
    expect(container.firstChild).toHaveClass('tally-live--bad')
    vi.useRealTimers()
  })

  it('stays silent when announce is off', () => {
    const { container } = render(<LiveValue label="x" value={1} announce="off" />)
    expect(container.querySelector('[aria-live]')).toBeNull()
  })
})

describe('SplitBar', () => {
  const segments = [
    { label: 'Mobile', value: 60 },
    { label: 'Desktop', value: 30 },
    { label: 'Tablet', value: 10 },
  ]

  it('puts the numbers in a list inside a named figure', () => {
    render(<SplitBar label="Traffic by device" segments={segments} locale="en-US" />)
    const fig = screen.getByRole('figure', { name: 'Traffic by device' })
    expect(within(fig).getAllByRole('listitem')[0]).toHaveTextContent('Mobile6060%')
  })

  it('becomes a labelled image when the legend is off', () => {
    render(<SplitBar label="Traffic" segments={segments} legend={false} locale="en-US" />)
    expect(screen.getByRole('img')).toHaveAccessibleName('Traffic: Mobile 60%, Desktop 30%, Tablet 10%')
  })

  it('dims the other parts on hover', () => {
    const { container } = render(<SplitBar label="t" segments={segments} />)
    fireEvent.pointerEnter(screen.getAllByRole('listitem')[1])
    expect(container.firstChild).toHaveClass('tally-split--hover')
    expect(container.querySelectorAll('.tally-split__seg')[1]).toHaveAttribute('data-on')
  })
})

describe('large data', () => {
  it('handles 200,000 points without overflowing the stack', async () => {
    const { extent } = await import('../registry/tally/tally-motion')
    const big = Array.from({ length: 200000 }, (_, i) => (i % 201) - 100)
    expect(extent(big)).toEqual([-100, 100])
    expect(extent([])).toEqual([0, 0])
    expect(summarize(big)).toMatch(/^200000 values/)
    const days = Array.from({ length: 200000 }, (_, i) => ({ date: new Date(Date.UTC(2000, 0, 1) + i * 86400000).toISOString().slice(0, 10), value: i % 7 }))
    expect(buildGrid(days, 4, 1)).toHaveLength(7)
  })
})
