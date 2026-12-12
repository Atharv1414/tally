import { Code } from '../ui/Code'

const OVERRIDE = `/* Make every Tally accent your brand colour */
:root {
  --tally-accent: light-dark(#6d28d9, #c4b5fd);
  --tally-c1: var(--tally-accent);
  --tally-font-numeric: "IBM Plex Mono", ui-monospace, monospace;
}

/* Or theme one part of the page */
.billing {
  --tally-good: light-dark(#166534, #86efac);
  --tally-radius: 2px;
}`

const TOKENS: [string, string][] = [
  ['--tally-fg / --tally-muted', 'Text and secondary text'],
  ['--tally-surface / --tally-border', 'Card background and edge'],
  ['--tally-track', 'Empty part of rings, meters and bars'],
  ['--tally-accent', 'Default colour for lines, rings and bars'],
  ['--tally-good / --tally-bad / --tally-warn', 'News colours for Delta, Live Value and Threshold Meter'],
  ['--tally-c1 ... --tally-c5', 'Categorical palette for Split Bar'],
  ['--tally-heat-0 ... --tally-heat-4', 'Activity Grid levels, none to most'],
  ['--tally-focus', 'Focus ring'],
  ['--tally-duration / --tally-ease', 'Motion timing. Duration is 0 when reduced motion is on'],
  ['--tally-font-numeric', 'Font for numbers. Inherits by default; digits are always tabular'],
]

export function Theming() {
  return (
    <article className="doc" aria-labelledby="doc-title">
      <header className="doc__head">
        <p className="eyebrow">Getting started</p>
        <h1 id="doc-title">Theming</h1>
        <p className="lede">
          Every colour, radius and timing is a CSS custom property with a light and a dark value. Override them anywhere; components
          pick up the nearest value.
        </p>
      </header>
      <Code code={OVERRIDE} lang="css" title="theme.css" />
      <h2>Tokens</h2>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Design tokens">
        <table className="props">
          <caption className="sr-only">Design tokens</caption>
          <thead>
            <tr>
              <th scope="col">Token</th>
              <th scope="col">Used for</th>
            </tr>
          </thead>
          <tbody>
            {TOKENS.map(([t, d]) => (
              <tr key={t}>
                <th scope="row">
                  <code>{t}</code>
                </th>
                <td>{d}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>Motion</h2>
      <p>
        Motion is short and only shows change: a number rolls, a bar grows, a value flashes once. When someone turns on reduced motion
        in their system settings, Tally skips every animation and shows the end state at once. Nothing depends on motion to make sense.
      </p>
    </article>
  )
}
