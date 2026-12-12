import { useEffect, useRef, useState } from 'react'
import { docByName, docs } from './docs'
import { useRoute } from './lib/router'
import { items } from './lib/sources'
import { ComponentPage } from './pages/ComponentPage'
import { Home } from './pages/Home'
import { Installation } from './pages/Installation'
import { Theming } from './pages/Theming'
import { Logo } from './ui/Logo'
import { ThemeToggle } from './ui/Theme'

const GUIDES: [string, string][] = [
  ['installation', 'Installation'],
  ['theming', 'Theming'],
]

function titleOf(route: string) {
  const slug = route.replace(/^\/docs\//, '')
  if (route === '/') return 'Tally: accessible data-display components for React'
  const guide = GUIDES.find(([s]) => s === slug)
  const item = items.find((i) => i.name === slug)
  return `${guide?.[1] ?? item?.title ?? 'Not found'} | Tally`
}

function NotFound() {
  return (
    <article className="doc" aria-labelledby="doc-title">
      <h1 id="doc-title">Page not found</h1>
      <p>
        <a href="#/">Go to the home page</a>
      </p>
    </article>
  )
}

export function App() {
  const route = useRoute()
  const slug = route.startsWith('/docs/') ? route.slice(6) : ''
  const [menuOpen, setMenuOpen] = useState(false)
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)

  useEffect(() => {
    document.title = titleOf(route)
    setMenuOpen(false)
    if (first.current) {
      first.current = false
      return
    }
    // Move focus to the new page, as a full page load would.
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [route])

  const doc = docByName(slug)
  const page = route === '/' ? <Home /> : slug === 'installation' ? <Installation /> : slug === 'theming' ? <Theming /> : doc ? <ComponentPage key={doc.name} doc={doc} /> : <NotFound />
  const isDocs = route !== '/'

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus() }}>
        Skip to content
      </a>
      <header className="top">
        <a className="brand" href="#/" aria-label="Tally home">
          <Logo />
          <span aria-hidden="true">tally</span>
        </a>
        <nav aria-label="Main" className="top__nav">
          <a href="#/docs/installation" aria-current={isDocs ? 'page' : undefined}>
            Docs
          </a>
          <a href="https://github.com/Atharv1414/tally">GitHub</a>
        </nav>
        <ThemeToggle />
      </header>
      <div className={`shell${isDocs ? ' shell--docs' : ''}`}>
        {isDocs ? (
          <aside className="side">
            <button
              type="button"
              className="side__toggle btn btn--quiet"
              aria-expanded={menuOpen}
              aria-controls="side-nav"
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? 'Close menu' : 'Menu'}
            </button>
            <nav id="side-nav" aria-label="Docs" className={`side__nav${menuOpen ? ' is-open' : ''}`}>
              <p className="side__group" id="g-start">Getting started</p>
              <ul aria-labelledby="g-start">
                {GUIDES.map(([s, t]) => (
                  <li key={s}>
                    <a href={`#/docs/${s}`} aria-current={slug === s ? 'page' : undefined}>
                      {t}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="side__group" id="g-comp">Components</p>
              <ul aria-labelledby="g-comp">
                {docs.map((d) => (
                  <li key={d.name}>
                    <a href={`#/docs/${d.name}`} aria-current={slug === d.name ? 'page' : undefined}>
                      {items.find((i) => i.name === d.name)?.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        ) : null}
        <main id="main" ref={main} tabIndex={-1}>
          {page}
        </main>
      </div>
      <footer className="foot">
        <p>
          Tally is MIT licensed. Made by <a href="https://github.com/Atharv1414">Atharv Patil</a>.{' '}
          <a href="https://github.com/Atharv1414/tally/issues/new/choose">Suggest a component</a>.
        </p>
      </footer>
    </>
  )
}
