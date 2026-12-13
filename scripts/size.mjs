// Measures what each component adds to an app: its JS (with Tally files it
// imports, React excluded) minified, and its CSS (with tally.css) minified,
// both gzipped. Writes site/sizes.json and the README table.
// `node scripts/size.mjs --check` fails if anything is over budget or the
// committed numbers are stale.
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { transform } from 'lightningcss'
import { build } from 'rolldown'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const registry = JSON.parse(await readFile(join(root, 'registry.json'), 'utf8'))
const BUDGET = 4096 // bytes, JS + CSS gzipped, per component
const check = process.argv.includes('--check')

const gz = (s) => gzipSync(Buffer.from(s), { level: 9 }).length

async function measure(name) {
  const css = new Set()
  const out = await build({
    input: join(root, 'registry/tally', `${name}.tsx`),
    external: [/^react($|\/)/],
    write: false,
    logLevel: 'silent',
    plugins: [
      {
        name: 'collect-css',
        resolveId(id, importer) {
          if (id.endsWith('.css')) return { id: join(dirname(importer), id), external: false }
        },
        load(id) {
          if (id.endsWith('.css')) {
            css.add(id)
            return { code: '', moduleType: 'js' }
          }
        },
      },
    ],
    output: { format: 'esm', minify: true },
  })
  const js = out.output.filter((o) => o.type === 'chunk').map((o) => o.code).join('')
  let styles = ''
  for (const f of [...css].sort()) styles += await readFile(f, 'utf8')
  const { code } = transform({ filename: 'x.css', code: Buffer.from(styles), minify: true })
  return { js: gz(js), css: gz(code.toString()) }
}

const sizes = {}
for (const item of registry.items.filter((i) => i.type === 'registry:ui')) {
  const s = await measure(item.name)
  sizes[item.name] = { ...s, total: s.js + s.css }
}

const kb = (b) => `${(b / 1024).toFixed(1)} kB`
const table = [
  '| Component | JS | CSS | Total |',
  '| --- | ---: | ---: | ---: |',
  ...registry.items
    .filter((i) => sizes[i.name])
    .map((i) => {
      const s = sizes[i.name]
      return `| [${i.title}](https://atharv1414.github.io/tally/docs/${i.name}/) | ${kb(s.js)} | ${kb(s.css)} | **${kb(s.total)}** |`
    }),
].join('\n')

const json = JSON.stringify(sizes, null, 2) + '\n'
const readmePath = join(root, 'README.md')
const readme = await readFile(readmePath, 'utf8')
const nextReadme = readme.replace(
  /(<!-- sizes:start -->)[\s\S]*?(<!-- sizes:end -->)/,
  (_, a, b) => `${a}\n${table}\n${b}`,
)
const sizesPath = join(root, 'site/sizes.json')

if (check) {
  const over = Object.entries(sizes).filter(([, s]) => s.total > BUDGET)
  // Allow a few bytes of drift between zlib builds; real changes are larger.
  const saved = JSON.parse(await readFile(sizesPath, 'utf8').catch(() => '{}'))
  const drift = (a, b) => !a || !b || Math.abs(a.total - b.total) > 24
  const stale =
    Object.keys(sizes).length !== Object.keys(saved).length || Object.entries(sizes).some(([n, s]) => drift(s, saved[n]))
  for (const [n, s] of over) console.error(`${n} is ${kb(s.total)}, over the ${kb(BUDGET)} budget`)
  if (stale) console.error('Sizes changed: run `npm run size` and commit site/sizes.json and README.md')
  if (over.length || stale) process.exit(1)
  console.log('sizes ok, all under', kb(BUDGET))
} else {
  await writeFile(sizesPath, json)
  await writeFile(readmePath, nextReadme)
  console.log(table)
}
