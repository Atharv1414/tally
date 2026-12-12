// Deterministic sample data, so demos and screenshots look the same every load.

export function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

export function walk(n: number, start: number, step: number, seed = 1, drift = 0.15): number[] {
  const r = seeded(seed)
  const out: number[] = []
  let v = start
  for (let i = 0; i < n; i++) {
    v = Math.max(0, v + (r() - 0.5 + drift) * step)
    out.push(Math.round(v))
  }
  return out
}

/** Daily activity ending on `end`, quieter at weekends. */
export function activity(days: number, end = '2026-12-11', seed = 7) {
  const r = seeded(seed)
  const last = Date.parse(`${end}T00:00:00Z`)
  return Array.from({ length: days }, (_, i) => {
    const t = last - (days - 1 - i) * 86400000
    const dow = new Date(t).getUTCDay()
    const busy = dow === 0 || dow === 6 ? 0.35 : 1
    const v = r() < 0.18 ? 0 : Math.round(r() * r() * 14 * busy)
    return { date: new Date(t).toISOString().slice(0, 10), value: v }
  })
}
