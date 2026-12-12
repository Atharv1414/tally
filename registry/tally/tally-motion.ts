import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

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

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

/**
 * Moves a number toward `target` over `duration` ms. Jumps straight there
 * when motion is reduced or `duration` is 0. Starts at `from` on first render.
 */
export function useTween(target: number, duration = 600, from = target): number {
  const reduced = useReducedMotion()
  const [value, setValue] = useState(reduced ? target : from)
  const current = useRef(value)

  useEffect(() => {
    if (reduced || duration <= 0 || !Number.isFinite(target)) {
      current.current = target
      setValue(target)
      return
    }
    const start = current.current
    if (start === target) return
    let frame = 0
    const t0 = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / duration)
      const next = start + (target - start) * easeOut(t)
      current.current = next
      setValue(next)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, duration, reduced])

  return value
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
