// Renders every docs route to static HTML after `vite build`, so pages load
// with content, work without JS, and can be indexed. Also writes 404.html,
// sitemap.xml and robots.txt.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssrOut = join(root, 'node_modules/.tally-ssr')
const SITE = 'https://atharv1414.github.io/tally'

await build({
  root,
  logLevel: 'warn',
  build: { ssr: 'site/entry-server.tsx', outDir: ssrOut, emptyOutDir: true },
})
const { render, pages, NOT_FOUND } = await import(pathToFileURL(join(ssrOut, 'entry-server.js')).href)
const template = await readFile(join(dist, 'index.html'), 'utf8')

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function page(meta, html, canonical) {
  let out = template
  out = out.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(meta.title)}</title>`)
  out = out.replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + esc(meta.description))
  out = out.replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + esc(meta.title))
  out = out.replace(/(<meta property="og:description" content=")[^"]*/, (_, a) => a + esc(meta.description))
  const head = canonical
    ? `<link rel="canonical" href="${canonical}" />\n    <meta property="og:url" content="${canonical}" />\n    <meta property="og:type" content="website" />`
    : '<meta name="robots" content="noindex" />'
  if (!out.includes('<!--head-->')) throw new Error('index.html lost its <!--head--> marker')
  out = out.replace('<!--head-->', () => head)
  return out.replace('<div id="root"></div>', () => `<div id="root">${html}</div>`)
}

const urlOf = (route) => `${SITE}${route === '/' ? '/' : `${route}/`}`

for (const meta of pages) {
  const html = page(meta, render(meta.route), urlOf(meta.route))
  const dir = join(dist, meta.route)
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, 'index.html'), html)
}
await writeFile(join(dist, '404.html'), page(NOT_FOUND, render(NOT_FOUND.route), null))

const today = new Date().toISOString().slice(0, 10)
await writeFile(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .map((p) => `  <url><loc>${urlOf(p.route)}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`,
)
await writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
await rm(ssrOut, { recursive: true, force: true })
console.log(`prerendered ${pages.length} pages, 404.html, sitemap.xml, robots.txt`)
