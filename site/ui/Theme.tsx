import { useSyncExternalStore } from 'react'

type Mode = 'system' | 'light' | 'dark'
const KEY = 'tally-theme'
const EVENT = 'tally:theme'

function read(): Mode {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : 'system'
  } catch {
    return 'system'
  }
}

function subscribe(fn: () => void) {
  window.addEventListener(EVENT, fn)
  window.addEventListener('storage', fn)
  return () => {
    window.removeEventListener(EVENT, fn)
    window.removeEventListener('storage', fn)
  }
}

function save(mode: Mode) {
  const root = document.documentElement
  try {
    if (mode === 'system') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, mode)
  } catch {
    // Storage can be blocked; the choice still applies to this page.
  }
  if (mode === 'system') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', mode)
  window.dispatchEvent(new Event(EVENT))
}

/** Cycles system, light and dark. index.html applies the saved choice before first paint. */
export function ThemeToggle() {
  const mode = useSyncExternalStore(subscribe, read, () => 'system' as Mode)
  const next: Mode = mode === 'system' ? 'light' : mode === 'light' ? 'dark' : 'system'
  return (
    <button type="button" className="icon-btn theme-btn" onClick={() => save(next)} aria-label={`Theme: ${mode}. Switch to ${next}`}>
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
        {mode === 'light' ? (
          <>
            <circle cx="8" cy="8" r="3" />
            <path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" />
          </>
        ) : mode === 'dark' ? (
          <path d="M13.5 9.5A5.5 5.5 0 0 1 6.5 2.5a5.5 5.5 0 1 0 7 7Z" />
        ) : (
          <>
            <rect x="1.5" y="2.5" width="13" height="9" rx="1.5" />
            <path d="M5.5 14h5M8 11.5V14" />
          </>
        )}
      </svg>
      <span className="theme-btn__text" aria-hidden="true">{mode[0].toUpperCase() + mode.slice(1)}</span>
    </button>
  )
}
