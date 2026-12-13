import { useMemo, useState } from 'react'
import type { Doc } from '../docs'
import sizes from '../sizes.json'
import { parseProps } from '../lib/props'
import { REGISTRY, fileName, items, sources } from '../lib/sources'
import { Code } from '../ui/Code'
import { Controls, type Values } from '../ui/Controls'
import { PropsTable } from '../ui/PropsTable'
import { Tabs } from '../ui/Tabs'
import { href } from '../lib/router'

export function ComponentPage({ doc }: { doc: Doc }) {
  const item = items.find((i) => i.name === doc.name)!
  const [values, setValues] = useState<Values>(doc.defaults)
  const [replay, setReplay] = useState(0)

  const main = `${doc.name}.tsx`
  const rows = useMemo(() => parseProps(sources[main] ?? '', doc.component), [main, doc.component])
  const deps = (item.registryDependencies ?? []).map((d) => d.split('/').pop()!.replace('.json', ''))
  const files = item.files.map((f) => fileName(f.path))
  const depFiles = deps.flatMap((d) => items.find((i) => i.name === d)?.files.map((f) => fileName(f.path)) ?? [])
  const cli = `npx shadcn@latest add ${REGISTRY}/${doc.name}.json`
  const size = (sizes as Record<string, { total: number }>)[doc.name]

  return (
    <article className="doc" aria-labelledby="doc-title">
      <header className="doc__head">
        <p className="eyebrow">{item.categories?.[0]}</p>
        <h1 id="doc-title">{item.title}</h1>
        <p className="lede">{item.description}</p>
        <ul className="facts" aria-label="At a glance">
          <li>{size ? `${(size.total / 1024).toFixed(1)} kB gzipped` : null}</li>
          <li>No dependencies besides React</li>
          <li>Light and dark</li>
          <li>Reduced motion</li>
        </ul>
      </header>

      <section className="demo" aria-label="Live preview">
        <div className="demo__stage">
          <div className="demo__preview" key={replay}>
            {doc.render(values)}
          </div>
          <div className="demo__actions">
            <button type="button" className="btn btn--quiet" onClick={() => setReplay((r) => r + 1)}>
              Replay
            </button>
            <button type="button" className="btn btn--quiet" onClick={() => setValues(doc.defaults)}>
              Reset props
            </button>
          </div>
        </div>
        <Controls controls={doc.controls} values={values} onChange={setValues} />
      </section>

      <Code code={doc.usage(values)} title="Usage" />

      <h2>Install</h2>
      <Tabs
        label="Install method"
        tabs={[
          {
            id: 'cli',
            label: 'shadcn CLI',
            content: (
              <>
                <Code code={cli} lang="bash" title="Terminal" />
                <p className="note">
                  Adds {[...depFiles, ...files].join(', ')} to your components folder under <code>tally/</code>. Needs a{' '}
                  <code>components.json</code>; run <code>npx shadcn@latest init</code> first if you have none.
                </p>
              </>
            ),
          },
          {
            id: 'manual',
            label: 'Copy and paste',
            content: (
              <>
                <p className="note">
                  Put these files in one folder, for example <code>src/components/tally/</code>. Every component also needs the two base files,{' '}
                  <a href={href('/docs/installation')}>shown on Installation</a>
                  {deps.length > 1 ? `, plus ${deps.filter((d) => d !== 'tally-base').join(', ')}` : ''}.
                </p>
                <Tabs
                  label="Source files"
                  tabs={files.map((f) => ({
                    id: f.replace('.', '-'),
                    label: f,
                    content: <Code code={sources[f]} lang={f.endsWith('.css') ? 'css' : 'tsx'} title={f} tall />,
                  }))}
                />
              </>
            ),
          },
        ]}
      />

      <h2>Props</h2>
      <PropsTable rows={rows} caption={`${doc.component} props`} />

      <h2>Accessibility</h2>
      <ul className="checks">
        {doc.a11y.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>

      {doc.keyboard ? (
        <>
          <h3>Keyboard</h3>
          <table className="keys">
            <caption className="sr-only">Keyboard shortcuts for {item.title}</caption>
            <thead>
              <tr>
                <th scope="col">Key</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {doc.keyboard.map(([k, a]) => (
                <tr key={k}>
                  <td>
                    <kbd>{k}</kbd>
                  </td>
                  <td>{a}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : null}
    </article>
  )
}
