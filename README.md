<div align="center">

# Tally

**Numbers people can read.**

Accessible, animated data-display components for React dashboards.<br>
Copy them into your app, or install one with the shadcn CLI. No runtime dependencies.

[Docs and live demos](https://atharv1414.github.io/tally/) ·
[Components](#components) ·
[Quick start](#quick-start) ·
[Why Tally](#why-tally)

[![CI](https://github.com/Atharv1414/tally/actions/workflows/ci.yml/badge.svg)](https://github.com/Atharv1414/tally/actions/workflows/ci.yml)
[![MIT licence](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)
![React 19](https://img.shields.io/badge/React-18%20%7C%2019-0b6bcb)
![axe: 0 violations](https://img.shields.io/badge/axe-0%20violations-0a7a45)
![Each component under 4 kB gzipped](https://img.shields.io/badge/size-under%204%20kB%20each-0f8a7e)
![No runtime dependencies](https://img.shields.io/badge/dependencies-0-0f8a7e)

<img alt="Stat cards whose digits roll to new values, a live visitor count that flashes on change, and meters that move with the data." src="docs/hero.gif" width="900">

</div>

## Quick start

**With the shadcn CLI** (projects with a `components.json`):

```bash
npx shadcn@latest add https://atharv1414.github.io/tally/r/stat-card.json
```

Files land in `components/tally/`, with their dependencies. Then:

```tsx
import { StatCard } from '@/components/tally/stat-card'

<StatCard
  label="Monthly revenue"
  value={48200}
  format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
  delta={0.08}
  period="vs last month"
  trend={monthlyRevenue}
/>
```

**By hand:** copy `tally.css`, `tally-motion.ts` and the component's `.tsx` and `.css` files from
[registry/tally](registry/tally) into one folder. That's all.

**Once, in your global CSS**, let Tally follow light and dark mode:

```css
:root { color-scheme: light dark; }
```

## Components

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/dashboard-dark.png">
  <img alt="A dashboard built with Tally: stat cards with rolling numbers, changes and sparklines, a progress ring, two threshold meters, a ranked bar list, a split bar and a year-long activity grid." src="docs/dashboard-light.png" width="900">
</picture>

| Component | What it is | Screen readers hear |
| --- | --- | --- |
| [Rolling Number](https://atharv1414.github.io/tally/docs/rolling-number/) | Digits roll into place like an odometer | The formatted value, once |
| [Delta](https://atharv1414.github.io/tally/docs/delta/) | Change badge, coloured for good or bad news | "up 12.4% vs last week" |
| [Sparkline](https://atharv1414.github.io/tally/docs/sparkline/) | Small trend line; optional keyboard scrubbing | "30 values, rising from 410 to 688. Lowest 410, highest 688." |
| [Stat Card](https://atharv1414.github.io/tally/docs/stat-card/) | Headline number with change and trend | A named group: label, value, change, trend |
| [Progress Ring](https://atharv1414.github.io/tally/docs/progress-ring/) | Circular progressbar | "Storage used, 68%" or your own text |
| [Threshold Meter](https://atharv1414.github.io/tally/docs/threshold-meter/) | Styleable meter with low and high marks | "CPU load, 92%, high, needs attention" |
| [Bar List](https://atharv1414.github.io/tally/docs/bar-list/) | Ranked list with a bar behind each row | A real ordered list with real numbers |
| [Split Bar](https://atharv1414.github.io/tally/docs/split-bar/) | One bar split into parts, with a legend | Each part's name, value and share |
| [Activity Grid](https://atharv1414.github.io/tally/docs/activity-grid/) | Calendar heatmap, built as an ARIA grid | "3 commits on Tuesday, 8 December 2026" |
| [Live Value](https://atharv1414.github.io/tally/docs/live-value/) | Value from a live feed that flashes on change | "Active users rose to 1,302", at a calm pace |

Every component page has a live preview, prop controls, generated usage code, copy buttons, a props
table read from the source, and notes on accessibility and keyboard use.

<img alt="The Sparkline docs page: a live preview beside prop controls, with generated usage code below." src="docs/docs-sparkline.png" width="900">

## Size

What each component adds to your bundle, minified and gzipped, including the Tally files it imports
(React not counted). CI fails if any component goes over 4 kB.

<!-- sizes:start -->
| Component | JS | CSS | Total |
| --- | ---: | ---: | ---: |
| [Rolling Number](https://atharv1414.github.io/tally/docs/rolling-number/) | 0.7 kB | 0.7 kB | **1.4 kB** |
| [Delta](https://atharv1414.github.io/tally/docs/delta/) | 0.7 kB | 0.7 kB | **1.4 kB** |
| [Sparkline](https://atharv1414.github.io/tally/docs/sparkline/) | 1.6 kB | 1.0 kB | **2.6 kB** |
| [Stat Card](https://atharv1414.github.io/tally/docs/stat-card/) | 2.4 kB | 1.5 kB | **3.8 kB** |
| [Progress Ring](https://atharv1414.github.io/tally/docs/progress-ring/) | 0.8 kB | 0.8 kB | **1.6 kB** |
| [Threshold Meter](https://atharv1414.github.io/tally/docs/threshold-meter/) | 0.9 kB | 0.9 kB | **1.8 kB** |
| [Bar List](https://atharv1414.github.io/tally/docs/bar-list/) | 0.8 kB | 1.0 kB | **1.8 kB** |
| [Split Bar](https://atharv1414.github.io/tally/docs/split-bar/) | 0.9 kB | 0.9 kB | **1.9 kB** |
| [Activity Grid](https://atharv1414.github.io/tally/docs/activity-grid/) | 1.6 kB | 1.0 kB | **2.7 kB** |
| [Live Value](https://atharv1414.github.io/tally/docs/live-value/) | 0.8 kB | 0.8 kB | **1.6 kB** |
<!-- sizes:end -->

## Why Tally

Most dashboard components are pictures. A sparkline is an `<svg>` with no name, a heatmap is 365
unlabelled squares, and a red number means "bad" only to people who can see red. Tally treats the
spoken form of each number as part of the design.

- **Read, not just seen.** Every chart has a text summary; every change is said in words; every
  meter names its zone. Meaning never rests on colour alone.
- **Keyboard first.** The interactive sparkline is a slider; the activity grid is one Tab stop with
  arrow keys, following the WAI-ARIA patterns.
- **Calm motion.** Motion marks change and nothing else. With reduced motion on, every animation is
  skipped and the end state shows at once. Live feeds can be paused and announce at most every
  10 seconds.
- **Light and dark** from one set of CSS custom properties using `light-dark()`. Override any token
  on `:root` or on one part of the page.
- **Yours to edit.** No package to update, no chart library, no Tailwind requirement. Each component
  is one `.tsx` and one `.css` file, 1.4 to 3.8 kB gzipped.
- **Tested.** Unit tests with Vitest and Testing Library, and every docs page is checked with
  Playwright and axe in light and dark, on desktop and phone sizes.

## Theming

```css
:root {
  --tally-accent: light-dark(#6d28d9, #c4b5fd);
  --tally-good: light-dark(#166534, #86efac);
  --tally-radius: 2px;
}
```

The full list of tokens is on the [Theming page](https://atharv1414.github.io/tally/docs/theming/).

## Requirements

React 18 or 19. Browsers with CSS `light-dark()` (Chrome 123, Safari 17.5, Firefox 120 and later).
The files are TypeScript; Vite, Next.js and most modern tools compile them as they are.

## Develop

```bash
npm install
npm run dev        # docs site at http://localhost:5173
npm run check      # lint, typecheck, unit tests, size budget, build
npm run size       # update the size table
PW_CHANNEL=chrome npm run e2e   # Playwright + axe
```

Components live in [`registry/tally`](registry/tally) and are listed in [`registry.json`](registry.json).
`npm run build` turns that list into the shadcn registry under `/r/`.

## Contributing

Ideas and pull requests are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md). A new component needs a
spoken form, keyboard support if it is interactive, reduced-motion handling, both themes, tests and a
docs page.

## Licence

[MIT](LICENSE). All code here is original. Use it in anything, commercial or not.
