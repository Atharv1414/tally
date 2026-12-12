import { REGISTRY, sources } from '../lib/sources'
import { Code } from '../ui/Code'

export function Installation() {
  return (
    <article className="doc" aria-labelledby="doc-title">
      <header className="doc__head">
        <p className="eyebrow">Getting started</p>
        <h1 id="doc-title">Installation</h1>
        <p className="lede">
          Tally is not a package. You copy the components into your project and own the code. They need React 18 or 19 and nothing
          else: no Tailwind, no chart library, no runtime dependencies.
        </p>
      </header>

      <h2>1. Let the page pick light or dark</h2>
      <p>
        Tally colours use the CSS <code>light-dark()</code> function, which follows the page&apos;s <code>color-scheme</code>. Add this
        once to your global CSS, or set <code>color-scheme: dark</code> on any element to force a theme for that part of the page.
      </p>
      <Code code={`:root {\n  color-scheme: light dark;\n}`} lang="css" title="global.css" />

      <h2>2a. With the shadcn CLI</h2>
      <p>
        If your project has a <code>components.json</code>, add any component by URL. Its dependencies, including the base files below,
        come with it. Files land in <code>components/tally/</code>.
      </p>
      <Code code={`npx shadcn@latest add ${REGISTRY}/stat-card.json`} lang="bash" title="Terminal" />

      <h2>2b. By hand</h2>
      <p>
        Make a folder such as <code>src/components/tally/</code> and save these two base files in it. Then copy each component&apos;s
        <code>.tsx</code> and <code>.css</code> files from its page into the same folder.
      </p>
      <Code code={sources['tally-motion.ts']} title="tally-motion.ts" tall />
      <Code code={sources['tally.css']} lang="css" title="tally.css" tall />

      <h2>Using plain JavaScript?</h2>
      <p>
        The files are TypeScript, which Vite, Next.js and most modern tools compile without extra setup. If yours does not, remove the
        type annotations and the <code>interface</code> blocks; nothing else changes.
      </p>
    </article>
  )
}
