// Reads a component's props table straight from its source, so the docs
// can never drift from the code: the `export interface XProps` block gives
// names, types and JSDoc; the function's destructuring gives defaults.

export interface PropRow {
  name: string
  type: string
  required: boolean
  defaultValue?: string
  description: string
}

export function parseProps(source: string, component: string): PropRow[] {
  const block = new RegExp(`export interface ${component}Props \\{([\\s\\S]*?)\\n\\}`).exec(source)
  if (!block) return []
  const rows: PropRow[] = []
  let doc = ''
  for (const raw of block[1].split('\n')) {
    const line = raw.trim()
    const jsdoc = /^\/\*\*\s*(.*?)\s*\*\/$/.exec(line)
    if (jsdoc) {
      doc = jsdoc[1]
      continue
    }
    const prop = /^(\w+)(\?)?:\s*(.+)$/.exec(line)
    if (prop) {
      rows.push({ name: prop[1], required: !prop[2], type: prop[3], description: doc })
      doc = ''
    }
  }
  const fn = new RegExp(`export function ${component}\\(\\{([\\s\\S]*?)\\}:`).exec(source)
  if (fn) {
    for (const m of fn[1].matchAll(/(\w+)\s*=\s*([^,\n]+?)\s*(?:,|$)/gm)) {
      const row = rows.find((r) => r.name === m[1])
      if (row) row.defaultValue = m[2]
    }
  }
  return rows
}
