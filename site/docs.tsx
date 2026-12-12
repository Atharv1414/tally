import { useEffect, useState, type ReactNode } from 'react'
import { ActivityGrid } from '../registry/tally/activity-grid'
import { BarList } from '../registry/tally/bar-list'
import { Delta } from '../registry/tally/delta'
import { LiveValue } from '../registry/tally/live-value'
import { ProgressRing } from '../registry/tally/progress-ring'
import { RollingNumber } from '../registry/tally/rolling-number'
import { Sparkline } from '../registry/tally/sparkline'
import { SplitBar } from '../registry/tally/split-bar'
import { StatCard } from '../registry/tally/stat-card'
import { ThresholdMeter } from '../registry/tally/threshold-meter'
import type { Control, Values } from './ui/Controls'
import { activity, walk } from './lib/data'
import { code, imports, tag } from './lib/jsx'

export interface Doc {
  name: string
  component: string
  controls: Control[]
  defaults: Values
  render: (v: Values) => ReactNode
  usage: (v: Values) => string
  a11y: string[]
  keyboard?: [string, string][]
}

const FORMATS: Record<string, Intl.NumberFormatOptions | undefined> = {
  number: undefined,
  currency: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 },
  compact: { notation: 'compact', maximumFractionDigits: 1 },
  percent: { style: 'percent', maximumFractionDigits: 1 },
}
const FORMAT_CODE: Record<string, string | undefined> = {
  number: undefined,
  currency: "{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }",
  compact: "{ notation: 'compact', maximumFractionDigits: 1 }",
  percent: "{ style: 'percent', maximumFractionDigits: 1 }",
}
const fmt = (v: Values) => FORMATS[String(v.format)]
const fmtCode = (v: Values) => (FORMAT_CODE[String(v.format)] ? code(FORMAT_CODE[String(v.format)]!) : undefined)
const s = (v: unknown) => String(v)
const n = (v: unknown) => Number(v)

const visits = walk(30, 420, 90, 3)
const revenue = walk(12, 31000, 5200, 11)
const days = activity(400)

const pages = [
  { label: '/pricing', value: 8421 },
  { label: '/docs/getting-started', value: 6120 },
  { label: '/blog/quarterly-report', value: 3904 },
  { label: '/changelog', value: 2210 },
  { label: '/about', value: 1288 },
  { label: '/careers', value: 702 },
]

/** Ticks a value on a timer for the Live Value demo. */
function Ticking({ every, render }: { every: number; render: (n: number) => ReactNode }) {
  const [value, setValue] = useState(1284)
  useEffect(() => {
    const id = setInterval(() => setValue((x) => Math.max(0, x + Math.round((Math.random() - 0.48) * 40))), every)
    return () => clearInterval(id)
  }, [every])
  return <>{render(value)}</>
}

export const docs: Doc[] = [
  {
    name: 'rolling-number',
    component: 'RollingNumber',
    controls: [
      { type: 'range', name: 'value', label: 'value', min: 0, max: 99999, step: 137 },
      { type: 'select', name: 'format', label: 'format', options: ['number', 'currency', 'compact'] },
      { type: 'range', name: 'duration', label: 'duration', min: 0, max: 2000, step: 50 },
    ],
    defaults: { value: 48213, format: 'currency', duration: 600 },
    render: (v) => (
      <span style={{ fontSize: 44, fontWeight: 600, letterSpacing: '-0.02em' }}>
        <RollingNumber value={n(v.value)} format={fmt(v)} duration={n(v.duration)} locale="en-US" />
      </span>
    ),
    usage: (v) =>
      `${imports(['RollingNumber', 'rolling-number'])}\n\n${tag('RollingNumber', {
        value: n(v.value),
        format: fmtCode(v),
        duration: n(v.duration) === 600 ? undefined : n(v.duration),
      })}`,
    a11y: [
      'Screen readers get the formatted value as plain text, once. The rolling reels are hidden from them, so nobody hears "0 1 2 3 4 5 6 7 8 9".',
      'With reduced motion on, digits change in place with no roll.',
      'Digits use tabular figures, so the width does not jump as values change.',
    ],
  },
  {
    name: 'delta',
    component: 'Delta',
    controls: [
      { type: 'range', name: 'value', label: 'value', min: -0.5, max: 0.5, step: 0.005 },
      { type: 'select', name: 'goodWhen', label: 'goodWhen', options: ['up', 'down'] },
      { type: 'text', name: 'period', label: 'period' },
    ],
    defaults: { value: 0.124, goodWhen: 'up', period: 'vs last week' },
    render: (v) => (
      <span style={{ fontSize: 18 }}>
        <Delta value={n(v.value)} goodWhen={s(v.goodWhen) as 'up' | 'down'} period={s(v.period) || undefined} locale="en-US" />
      </span>
    ),
    usage: (v) =>
      `${imports(['Delta', 'delta'])}\n\n${tag('Delta', {
        value: n(v.value),
        goodWhen: v.goodWhen === 'up' ? undefined : s(v.goodWhen),
        period: s(v.period) || undefined,
      })}`,
    a11y: [
      'The change is spoken as words, "up 12.4%" or "down 3%", so the arrow is not the only cue.',
      'Colour shows good or bad news. Set goodWhen="down" for numbers like costs or errors, where a fall is good.',
      'Colours meet WCAG AA contrast in both themes.',
    ],
  },
  {
    name: 'sparkline',
    component: 'Sparkline',
    controls: [
      { type: 'text', name: 'label', label: 'label' },
      { type: 'boolean', name: 'area', label: 'area' },
      { type: 'boolean', name: 'interactive', label: 'interactive' },
      { type: 'range', name: 'width', label: 'width', min: 60, max: 320, step: 10 },
      { type: 'range', name: 'height', label: 'height', min: 16, max: 80, step: 2 },
    ],
    defaults: { label: 'Visits, last 30 days', area: true, interactive: true, width: 240, height: 56 },
    render: (v) => (
      <Sparkline
        key={`${v.width}-${v.height}-${v.area}`}
        data={visits}
        label={s(v.label)}
        area={Boolean(v.area)}
        interactive={Boolean(v.interactive)}
        width={n(v.width)}
        height={n(v.height)}
        pointLabel={(i) => `Day ${i + 1}`}
      />
    ),
    usage: (v) =>
      `${imports(['Sparkline', 'sparkline'])}\n\nconst visits = [${visits.slice(0, 6).join(', ')}, ...]\n\n${tag('Sparkline', {
        data: code('visits'),
        label: s(v.label),
        area: Boolean(v.area),
        interactive: Boolean(v.interactive),
        pointLabel: v.interactive ? code('(i) => `Day ${i + 1}`') : undefined,
        width: n(v.width) === 120 ? undefined : n(v.width),
        height: n(v.height) === 32 ? undefined : n(v.height),
      })}`,
    a11y: [
      'A plain sparkline is an image whose name is the label plus a summary: how many values, the trend, the first and last, the lowest and highest.',
      'An interactive sparkline is a slider. Arrow keys move along the line and each point is read out, for example "Day 12: 431".',
      'The draw-in animation is skipped when reduced motion is on.',
    ],
    keyboard: [
      ['Left / Down', 'Previous point'],
      ['Right / Up', 'Next point'],
      ['Page Up / Page Down', '10 points forward or back'],
      ['Home / End', 'First or last point'],
      ['Escape', 'Hide the readout'],
    ],
  },
  {
    name: 'stat-card',
    component: 'StatCard',
    controls: [
      { type: 'text', name: 'label', label: 'label' },
      { type: 'range', name: 'value', label: 'value', min: 0, max: 200000, step: 500 },
      { type: 'select', name: 'format', label: 'format', options: ['currency', 'number', 'compact'] },
      { type: 'range', name: 'delta', label: 'delta', min: -0.4, max: 0.4, step: 0.01 },
      { type: 'select', name: 'goodWhen', label: 'goodWhen', options: ['up', 'down'] },
      { type: 'boolean', name: 'trend', label: 'trend' },
    ],
    defaults: { label: 'Monthly revenue', value: 48200, format: 'currency', delta: 0.08, goodWhen: 'up', trend: true },
    render: (v) => (
      <div style={{ width: 'min(100%, 320px)' }}>
        <StatCard
          label={s(v.label)}
          value={n(v.value)}
          format={fmt(v)}
          delta={n(v.delta)}
          goodWhen={s(v.goodWhen) as 'up' | 'down'}
          period="vs last month"
          trend={v.trend ? revenue : undefined}
          locale="en-US"
        />
      </div>
    ),
    usage: (v) =>
      `${imports(['StatCard', 'stat-card'])}\n\n${tag('StatCard', {
        label: s(v.label),
        value: n(v.value),
        format: fmtCode(v),
        delta: n(v.delta),
        goodWhen: v.goodWhen === 'up' ? undefined : s(v.goodWhen),
        period: 'vs last month',
        trend: v.trend ? code('monthlyRevenue') : undefined,
      })}`,
    a11y: [
      'The card is a group named by its label, so screen readers announce "Monthly revenue, group" before the numbers.',
      'Inside, the value, the change in words and the trend summary are read in order.',
      'It is built from Rolling Number, Delta and Sparkline, and installs them for you.',
    ],
  },
  {
    name: 'progress-ring',
    component: 'ProgressRing',
    controls: [
      { type: 'range', name: 'value', label: 'value', min: 0, max: 100 },
      { type: 'text', name: 'label', label: 'label' },
      { type: 'range', name: 'size', label: 'size', min: 32, max: 160, step: 4 },
      { type: 'range', name: 'thickness', label: 'thickness', min: 2, max: 20 },
      { type: 'boolean', name: 'showValue', label: 'showValue' },
    ],
    defaults: { value: 68, label: 'Storage used', size: 96, thickness: 8, showValue: true },
    render: (v) => (
      <ProgressRing value={n(v.value)} label={s(v.label)} size={n(v.size)} thickness={n(v.thickness)} showValue={Boolean(v.showValue)} locale="en-US" />
    ),
    usage: (v) =>
      `${imports(['ProgressRing', 'progress-ring'])}\n\n${tag('ProgressRing', {
        value: n(v.value),
        label: s(v.label),
        size: n(v.size) === 64 ? undefined : n(v.size),
        thickness: n(v.thickness) === 6 ? undefined : n(v.thickness),
        showValue: v.showValue ? undefined : code('false'),
      })}`,
    a11y: [
      'It has the progressbar role with min, max and current value, and a spoken value such as "68%".',
      'Pass valueText to say something more useful, such as "3 of 5 steps done".',
      'The ring eases to new values; with reduced motion it jumps.',
    ],
  },
  {
    name: 'threshold-meter',
    component: 'ThresholdMeter',
    controls: [
      { type: 'range', name: 'value', label: 'value', min: 0, max: 100 },
      { type: 'text', name: 'label', label: 'label' },
      { type: 'range', name: 'low', label: 'low', min: 0, max: 100 },
      { type: 'range', name: 'high', label: 'high', min: 0, max: 100 },
      { type: 'select', name: 'optimum', label: 'optimum', options: ['low', 'middle', 'high'] },
    ],
    defaults: { value: 72, label: 'CPU load', low: 40, high: 80, optimum: 'low' },
    render: (v) => (
      <div style={{ width: 'min(100%, 320px)' }}>
        <ThresholdMeter
          value={n(v.value)}
          label={s(v.label)}
          low={n(v.low)}
          high={n(v.high)}
          optimum={s(v.optimum) as 'low' | 'middle' | 'high'}
          format={{ style: 'unit', unit: 'percent' }}
          locale="en-US"
        />
      </div>
    ),
    usage: (v) =>
      `${imports(['ThresholdMeter', 'threshold-meter'])}\n\n${tag('ThresholdMeter', {
        value: n(v.value),
        label: s(v.label),
        low: n(v.low),
        high: n(v.high),
        optimum: v.optimum === 'middle' ? undefined : s(v.optimum),
        format: code("{ style: 'unit', unit: 'percent' }"),
      })}`,
    a11y: [
      'It has the meter role (not progressbar), because it shows a level, not progress toward a goal.',
      'The spoken value names the zone: "72%, normal" or "92%, high, needs attention", so colour is never the only signal.',
      'Low, high and optimum work like the HTML meter element.',
    ],
  },
  {
    name: 'bar-list',
    component: 'BarList',
    controls: [
      { type: 'text', name: 'label', label: 'label' },
      { type: 'range', name: 'limit', label: 'limit', min: 1, max: 6 },
      { type: 'boolean', name: 'sort', label: 'sort' },
      { type: 'boolean', name: 'links', label: 'links' },
    ],
    defaults: { label: 'Top pages by visits', limit: 5, sort: true, links: false },
    render: (v) => (
      <div style={{ width: 'min(100%, 420px)' }}>
        <BarList
          label={s(v.label)}
          items={v.links ? pages.map((p) => ({ ...p, href: `#${p.label}` })) : pages}
          limit={n(v.limit)}
          sort={Boolean(v.sort)}
          locale="en-US"
        />
      </div>
    ),
    usage: (v) =>
      `${imports(['BarList', 'bar-list'])}\n\nconst pages = [\n  { label: '/pricing', value: 8421${v.links ? ", href: '/pricing'" : ''} },\n  { label: '/docs/getting-started', value: 6120 },\n  // ...\n]\n\n${tag('BarList', {
        label: s(v.label),
        items: code('pages'),
        limit: n(v.limit),
        sort: v.sort ? undefined : code('false'),
      })}`,
    a11y: [
      'It is an ordered list named by its label, so screen readers say "list, 5 items" and read each label with its number.',
      'The bars are decoration and hidden from assistive tech. The number is always visible text.',
      'Rows can be links; long labels are cut with an ellipsis but stay whole for screen readers.',
    ],
  },
  {
    name: 'split-bar',
    component: 'SplitBar',
    controls: [
      { type: 'text', name: 'label', label: 'label' },
      { type: 'range', name: 'mobile', label: 'Mobile value', min: 0, max: 100 },
      { type: 'boolean', name: 'showPercent', label: 'showPercent' },
      { type: 'boolean', name: 'legend', label: 'legend' },
    ],
    defaults: { label: 'Visits by device', mobile: 58, showPercent: true, legend: true },
    render: (v) => (
      <div style={{ width: 'min(100%, 380px)' }}>
        <SplitBar
          label={s(v.label)}
          segments={[
            { label: 'Mobile', value: n(v.mobile) },
            { label: 'Desktop', value: 31 },
            { label: 'Tablet', value: 8 },
            { label: 'Other', value: 3 },
          ]}
          showPercent={Boolean(v.showPercent)}
          legend={Boolean(v.legend)}
          locale="en-US"
        />
      </div>
    ),
    usage: (v) =>
      `${imports(['SplitBar', 'split-bar'])}\n\n${tag('SplitBar', {
        label: s(v.label),
        segments: code(`[\n    { label: 'Mobile', value: ${n(v.mobile)} },\n    { label: 'Desktop', value: 31 },\n    { label: 'Tablet', value: 8 },\n    { label: 'Other', value: 3 },\n  ]`),
        showPercent: v.showPercent ? undefined : code('false'),
        legend: v.legend ? undefined : code('false'),
      })}`,
    a11y: [
      'It is a figure named by its label. The legend is a list with each part\'s name, value and share.',
      'With the legend off, the bar becomes an image whose name lists every part and its percent.',
      'Colours come from a palette tested for contrast in both themes; the legend repeats every colour as text.',
    ],
  },
  {
    name: 'activity-grid',
    component: 'ActivityGrid',
    controls: [
      { type: 'text', name: 'label', label: 'label' },
      { type: 'range', name: 'weeks', label: 'weeks', min: 4, max: 53 },
      { type: 'select', name: 'weekStart', label: 'weekStart', options: ['1', '0'] },
      { type: 'boolean', name: 'legend', label: 'legend' },
    ],
    defaults: { label: 'Commits, last 6 months', weeks: 26, weekStart: '1', legend: true },
    render: (v) => (
      <ActivityGrid
        data={days}
        label={s(v.label)}
        weeks={n(v.weeks)}
        weekStart={n(v.weekStart) as 0 | 1}
        unit={['commit', 'commits']}
        legend={Boolean(v.legend)}
        locale="en-GB"
      />
    ),
    usage: (v) =>
      `${imports(['ActivityGrid', 'activity-grid'])}\n\n// [{ date: '2026-12-11', value: 4 }, ...]\n${tag('ActivityGrid', {
        data: code('commits'),
        label: s(v.label),
        weeks: n(v.weeks) === 26 ? undefined : n(v.weeks),
        weekStart: v.weekStart === '1' ? undefined : code('0'),
        unit: code("['commit', 'commits']"),
        legend: v.legend ? undefined : code('false'),
      })}`,
    a11y: [
      'It is an ARIA grid with one Tab stop. Rows are weekdays, with a row header naming each day.',
      'Every day is read as a sentence, for example "3 commits on Tuesday, 8 December 2026".',
      'Dates are handled in UTC, so no day shifts for people in other time zones.',
      'On narrow screens the grid scrolls sideways inside its own box; the page never does.',
    ],
    keyboard: [
      ['Arrow keys', 'Move one day or one week'],
      ['Home / End', 'First or last week in the row'],
      ['Ctrl + Home / End', 'First or last day'],
      ['Page Up / Page Down', 'Four weeks back or forward'],
      ['Escape', 'Hide the readout'],
    ],
  },
  {
    name: 'live-value',
    component: 'LiveValue',
    controls: [
      { type: 'text', name: 'label', label: 'label' },
      { type: 'select', name: 'announce', label: 'announce', options: ['polite', 'off'] },
      { type: 'range', name: 'announceEvery', label: 'announceEvery', min: 2000, max: 30000, step: 1000 },
      { type: 'range', name: 'every', label: 'demo: update every (ms)', min: 500, max: 5000, step: 250 },
    ],
    defaults: { label: 'Active users', announce: 'off', announceEvery: 10000, every: 1500 },
    render: (v) => (
      <span style={{ fontSize: 28 }}>
        <Ticking
          every={n(v.every)}
          render={(x) => (
            <LiveValue
              value={x}
              label={s(v.label)}
              announce={s(v.announce) as 'polite' | 'off'}
              announceEvery={n(v.announceEvery)}
              locale="en-US"
            />
          )}
        />
      </span>
    ),
    usage: (v) =>
      `${imports(['LiveValue', 'live-value'])}\n\n${tag('LiveValue', {
        value: code('activeUsers'),
        label: s(v.label),
        announce: v.announce === 'polite' ? undefined : s(v.announce),
        announceEvery: n(v.announceEvery) === 10000 ? undefined : n(v.announceEvery),
      })}`,
    a11y: [
      'Changes are announced through a polite live region, at most once per announceEvery (10 seconds by default), so a fast feed never floods a screen reader.',
      'Announcements are sentences: "Active users rose to 1,302".',
      'The flash is a short colour fade. With reduced motion there is no fade; the arrow still shows the direction.',
      'This demo keeps announcements off so it does not talk over the page. Turn them on above to hear them.',
    ],
  },
]

export const docByName = (name: string) => docs.find((d) => d.name === name)
