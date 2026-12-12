// Builds public/r/*.json from registry.json, in the shadcn registry-item format,
// with each file's source inlined. Run by `npm run build` and `npm run dev`.
// REGISTRY_URL changes the base URL of dependency links (for local testing).
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const registry = JSON.parse(await readFile(join(root, 'registry.json'), 'utf8'))
const PUBLISHED = 'https://atharv1414.github.io/tally'
const base = (process.env.REGISTRY_URL || PUBLISHED).replace(/\/$/, '')
const out = join(root, 'public', 'r')

const relink = (dep) => (dep.startsWith(PUBLISHED) ? base + dep.slice(PUBLISHED.length) : dep)

await rm(out, { recursive: true, force: true })
await mkdir(out, { recursive: true })

for (const item of registry.items) {
  const files = await Promise.all(
    item.files.map(async (f) => ({ ...f, content: await readFile(join(root, f.path), 'utf8') })),
  )
  const built = {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    ...item,
    registryDependencies: item.registryDependencies?.map(relink),
    files,
  }
  await writeFile(join(out, `${item.name}.json`), JSON.stringify(built, null, 2) + '\n')
}

const index = { ...registry, items: registry.items.map(({ files, ...rest }) => ({ ...rest, files: files.map(({ path, type, target }) => ({ path, type, target })) })) }
await writeFile(join(out, 'registry.json'), JSON.stringify(index, null, 2) + '\n')
console.log(`registry: ${registry.items.length} items -> public/r (base ${base})`)
