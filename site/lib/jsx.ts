// Prints a JSX usage snippet from the current control values.

type Attr = string | number | boolean | undefined | { code: string }

export const code = (c: string) => ({ code: c })

export function tag(name: string, attrs: Record<string, Attr>, children?: string): string {
  const parts: string[] = []
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue
    if (v === true) parts.push(k)
    else if (typeof v === 'string') parts.push(`${k}="${v.replace(/"/g, '&quot;')}"`)
    else if (typeof v === 'number') parts.push(`${k}={${v}}`)
    else parts.push(`${k}={${v.code}}`)
  }
  const oneLine = `<${name}${parts.length ? ' ' + parts.join(' ') : ''}`
  const open = oneLine.length > 72 ? `<${name}\n${parts.map((p) => `  ${p}`).join('\n')}\n` : oneLine
  if (children === undefined) return `${open}${open.endsWith('\n') ? '/>' : ' />'}`
  return `${open}${open.endsWith('\n') ? '' : ''}>\n  ${children}\n</${name}>`
}

export const imports = (...names: [string, string][]) =>
  names.map(([c, file]) => `import { ${c} } from '@/components/tally/${file}'`).join('\n')
