import { useSyncExternalStore } from 'react'

// Real paths under the site base (e.g. /tally/docs/sparkline/), so every page
// can be prerendered and indexed. Internal links are plain <a href>; a single
// document click handler turns them into client-side navigations.

export const BASE = import.meta.env.BASE_URL // "/" or "/tally/"
const EVENT = 'tally:navigate'

/** "/docs/sparkline" -> "/tally/docs/sparkline/" */
export function href(route: string): string {
  const clean = route.replace(/^\/+|\/+$/g, '')
  return clean ? `${BASE}${clean}/` : BASE
}

/** "/tally/docs/sparkline/" -> "/docs/sparkline" */
export function routeOf(pathname: string): string {
  const rest = pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname.replace(/^\//, '')
  const clean = rest.replace(/index\.html$/, '').replace(/\/+$/, '')
  return clean ? `/${clean}` : '/'
}

let serverRoute = '/'
/** Used by the prerender step to render a given page. */
export function setServerRoute(route: string) {
  serverRoute = route
}

const current = () => routeOf(window.location.pathname)

function subscribe(fn: () => void) {
  window.addEventListener('popstate', fn)
  window.addEventListener(EVENT, fn)
  return () => {
    window.removeEventListener('popstate', fn)
    window.removeEventListener(EVENT, fn)
  }
}

export function useRoute(): string {
  return useSyncExternalStore(subscribe, current, () => (typeof window === 'undefined' ? serverRoute : current()))
}

export function navigate(to: string) {
  window.history.pushState(null, '', to)
  window.dispatchEvent(new Event(EVENT))
}

/** Sends same-site link clicks through the client router. Call once on start. */
export function interceptLinks() {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = (e.target as Element).closest?.('a')
    if (!a || a.target || a.hasAttribute('download')) return
    const raw = a.getAttribute('href') ?? ''
    if (raw.startsWith('#')) return
    const url = new URL(a.href, window.location.href)
    if (url.origin !== window.location.origin || !url.pathname.startsWith(BASE)) return
    if (/\.\w+$/.test(url.pathname)) return // files such as /r/sparkline.json
    e.preventDefault()
    if (url.pathname !== window.location.pathname) navigate(url.pathname + url.search)
  })
}

/** Old links used #/docs/x. Send them to the real path. */
export function upgradeHashLink(): boolean {
  const h = window.location.hash
  if (!h.startsWith('#/')) return false
  window.history.replaceState(null, '', href(h.slice(1)))
  return true
}
