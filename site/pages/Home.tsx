import { useEffect, useState } from 'react'
import { ActivityGrid } from '../../registry/tally/activity-grid'
import { BarList } from '../../registry/tally/bar-list'
import { LiveValue } from '../../registry/tally/live-value'
import { ProgressRing } from '../../registry/tally/progress-ring'
import { SplitBar } from '../../registry/tally/split-bar'
import { StatCard } from '../../registry/tally/stat-card'
import { ThresholdMeter } from '../../registry/tally/threshold-meter'
import { useReducedMotion } from '../../registry/tally/tally-motion'
import { activity, seeded, walk } from '../lib/data'
import { REGISTRY, items } from '../lib/sources'
import { Code } from '../ui/Code'
import { href } from '../lib/router'

const commits = activity(380)
const baseTrend = walk(14, 300, 70, 5)

function useTicker(paused: boolean) {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setTick((t) => t + 1), 2600)
    return () => clearInterval(id)
  }, [paused])
  return tick
}

function Dashboard() {
  const reduced = useReducedMotion()
  const [paused, setPaused] = useState(false)
  // The prerendered page assumes full motion; pause once we know the user's setting.
  useEffect(() => {
    if (reduced) setPaused(true)
  }, [reduced])
  const tick = useTicker(paused)
  const r = seeded(tick + 1)
  const wobble = (base: number, spread: number) => Math.round(base + (tick ? (r() - 0.45) * spread : 0))
  const revenue = wobble(84210, 3000)
  const signups = wobble(1932, 120)
  const live = wobble(342, 40)
  const cpu = Math.max(5, Math.min(99, wobble(64, 30)))

  return (
    <section className="dash" aria-labelledby="dash-title">
      <div className="dash__head">
        <h2 id="dash-title" className="dash__title">
          Example dashboard
        </h2>
        <LiveValue label="On site now" value={live} announce="off" locale="en-US" />
        <button type="button" className="btn btn--quiet" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
          {paused ? 'Resume updates' : 'Pause updates'}
        </button>
      </div>
      <div className="dash__grid">
        <StatCard
          label="Revenue this month"
          value={revenue}
          format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
          delta={0.124}
          period="vs November"
          trend={[...baseTrend.slice(1), Math.round(revenue / 250)]}
          locale="en-US"
        />
        <StatCard label="New sign-ups" value={signups} delta={-0.031} period="vs November" trend={walk(14, 140, 30, 9, -0.1)} locale="en-US" />
        <StatCard label="Refund rate" value={0.018} format={{ style: 'percent', maximumFractionDigits: 1 }} delta={-0.22} goodWhen="down" period="vs November" locale="en-US" />
        <div className="dash__card dash__rings">
          <ProgressRing value={72} label="Quarterly target reached" size={72} thickness={7} />
          <div className="dash__meters">
            <ThresholdMeter label="CPU load" value={cpu} low={40} high={80} optimum="low" format={{ style: 'unit', unit: 'percent' }} locale="en-US" />
            <ThresholdMeter label="Cache hit rate" value={91} low={60} high={85} optimum="high" format={{ style: 'unit', unit: 'percent' }} locale="en-US" />
          </div>
        </div>
        <div className="dash__card dash__wide">
          <h3 className="dash__sub">Top pages</h3>
          <BarList
            label="Top pages by visits"
            limit={4}
            locale="en-US"
            items={[
              { label: '/pricing', value: 8421 },
              { label: '/docs/getting-started', value: 6120 },
              { label: '/blog/quarterly-report', value: 3904 },
              { label: '/changelog', value: 2210 },
            ]}
          />
        </div>
        <div className="dash__card dash__wide">
          <h3 className="dash__sub">Visits by device</h3>
          <SplitBar
            label="Visits by device"
            locale="en-US"
            segments={[
              { label: 'Mobile', value: 58 },
              { label: 'Desktop', value: 31 },
              { label: 'Tablet', value: 8 },
              { label: 'Other', value: 3 },
            ]}
          />
        </div>
        <div className="dash__card dash__full">
          <h3 className="dash__sub">Deploys</h3>
          <ActivityGrid label="Deploys, last 12 months" weeks={52} data={commits} unit={['deploy', 'deploys']} locale="en-GB" />
        </div>
      </div>
    </section>
  )
}

const PRINCIPLES: [string, string][] = [
  ['Read, not just seen', 'Every chart and number has a spoken form: a summary, a zone, a change in words. Screen readers get the data, not "image".'],
  ['Calm motion', 'Motion only marks change, and it all stops when reduced motion is on. Nothing loops, bounces or demands attention.'],
  ['Keyboard first', 'Sparklines, tabs and the activity grid work with arrow keys and one Tab stop, following the WAI-ARIA patterns.'],
  ['Yours to edit', 'Copy two files or run one command. No package to update, no runtime dependencies, about 1 to 3 kB per component.'],
]

export function Home() {
  return (
    <div className="home">
      <section className="hero" aria-labelledby="hero-title">
        <p className="eyebrow">Open source · MIT · React 19</p>
        <h1 id="hero-title">Numbers people can read.</h1>
        <p className="lede">
          Tally is a set of small, accessible, animated components for dashboards: rolling numbers, sparklines, stat cards, meters, bar
          lists and heatmaps. Copy them into your app, or install one with the shadcn CLI.
        </p>
        <div className="hero__actions">
          <a className="btn btn--primary" href={href('/docs/installation')}>
            Get started
          </a>
          <a className="btn" href={href('/docs/stat-card')}>
            Browse components
          </a>
          <a className="btn btn--quiet" href="https://github.com/Atharv1414/tally">
            GitHub
          </a>
        </div>
        <div className="hero__cmd">
          <Code code={`npx shadcn@latest add ${REGISTRY}/stat-card.json`} lang="bash" title="Terminal" />
        </div>
      </section>

      <Dashboard />

      <section aria-labelledby="why-title" className="principles">
        <h2 id="why-title">Why Tally</h2>
        <ul>
          {PRINCIPLES.map(([t, d]) => (
            <li key={t}>
              <h3>{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="all-title" className="gallery">
        <h2 id="all-title">Components</h2>
        <ul>
          {items
            .filter((i) => i.type === 'registry:ui')
            .map((i) => (
              <li key={i.name}>
                <a href={href(`/docs/${i.name}`)}>
                  <span className="gallery__name">{i.title}</span>
                  <span className="gallery__desc">{i.description}</span>
                </a>
              </li>
            ))}
        </ul>
      </section>
    </div>
  )
}
