import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {}
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

function getSnapshot() {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(QUERY).matches
}

/** True when the user has asked the system for less motion. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}

/** Formats with Intl.NumberFormat, caching the formatter per locale and options. */
const cache = new Map<string, Intl.NumberFormat>()
export function formatNumber(value: number, options?: Intl.NumberFormatOptions, locale?: string): string {
  const key = `${locale ?? ''}|${JSON.stringify(options ?? {})}`
  let f = cache.get(key)
  if (!f) {
    f = new Intl.NumberFormat(locale, options)
    cache.set(key, f)
  }
  return f.format(value)
}

/** Smallest and largest value, without spreading (safe for very long arrays). */
export function extent(values: Iterable<number>): [number, number] {
  let min = Infinity
  let max = -Infinity
  for (const v of values) {
    if (v < min) min = v
    if (v > max) max = v
  }
  return min === Infinity ? [0, 0] : [min, max]
}
