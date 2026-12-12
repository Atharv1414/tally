import registry from '../../registry.json'

const raw = import.meta.glob('../../registry/tally/*', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

/** Source text by file name, e.g. "sparkline.tsx". */
export const sources: Record<string, string> = Object.fromEntries(
  Object.entries(raw).map(([path, text]) => [path.split('/').pop()!, text]),
)

export type RegistryItem = (typeof registry.items)[number]
export const items = registry.items as RegistryItem[]
export const itemByName = (name: string) => items.find((i) => i.name === name)

export const REGISTRY = 'https://atharv1414.github.io/tally/r'
export const fileName = (path: string) => path.split('/').pop()!
