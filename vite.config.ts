import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vitest/config'

const base = process.env.BASE_PATH || '/'

/** Makes `vite preview` answer unknown paths with dist/404.html, as GitHub Pages does. */
function pagesNotFound(): Plugin {
  return {
    name: 'pages-404',
    configurePreviewServer(server) {
      const dist = server.config.build.outDir
      server.middlewares.use((req, res, next) => {
        const path = decodeURIComponent((req.url ?? '/').split('?')[0])
        if (!path.startsWith(base)) return next()
        const rel = path.slice(base.length)
        const file = join(dist, rel)
        const found = rel === '' || existsSync(file) && (!rel.endsWith('/') || existsSync(join(file, 'index.html')))
        if (found || !existsSync(join(dist, '404.html'))) return next()
        res.statusCode = 404
        res.setHeader('Content-Type', 'text/html')
        res.end(readFileSync(join(dist, '404.html')))
      })
    },
  }
}

// GitHub Pages serves the docs from /tally/; BASE_PATH is set in CI.
export default defineConfig({
  base,
  plugins: [react(), pagesNotFound()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './tests/setup.ts',
    include: ['tests/**/*.test.{ts,tsx}'],
  },
})
