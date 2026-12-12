// Takes the README screenshots and the social preview image from a built site.
// Usage: npm run build && npx vite preview --port 4173 & node scripts/shots.mjs
import { chromium } from '@playwright/test'

const url = process.env.SHOT_URL || 'http://localhost:4173/'
const out = process.env.SHOT_DIR || 'docs'
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL })

async function shot(name, { scheme = 'light', width = 1280, height = 800, path = '', clip, full = false, scale = 2 } = {}) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale, colorScheme: scheme, reducedMotion: 'reduce' })
  await page.goto(url + path)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(300)
  const target = clip ? page.locator(clip) : page
  await target.screenshot({ path: `${out}/${name}.png`, fullPage: full, animations: 'disabled' })
  await page.close()
}

await shot('dashboard-light', { clip: '.dash' })
await shot('dashboard-dark', { scheme: 'dark', clip: '.dash' })
await shot('home-light', { full: false, height: 900 })
await shot('home-dark', { scheme: 'dark', height: 900 })
await shot('docs-sparkline', { path: '#/docs/sparkline', height: 900 })
await shot('phone', { path: '', width: 390, height: 844, scale: 2 })

// Social preview: 1280x640, the dashboard beside the pitch.
{
  const { readFile } = await import('node:fs/promises')
  const img = (await readFile(`${out}/dashboard-light.png`)).toString('base64')
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 })
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
  await page.setContent(`<!doctype html><html><head><style>
    body{margin:0;width:1280px;height:640px;overflow:hidden;background:#f6f6f4;font-family:'Geist Variable',system-ui,sans-serif;color:#17191c;display:grid;grid-template-columns:470px 1fr;align-items:center}
    .t{padding:0 0 0 72px}.k{font-size:18px;font-weight:600;letter-spacing:.08em;color:#0b6bcb;text-transform:uppercase;display:flex;align-items:center;gap:12px}
    h1{font-size:68px;line-height:1.02;letter-spacing:-.035em;margin:20px 0 22px}p{font-size:24px;line-height:1.4;color:#5c636e;margin:0}
    img{width:900px;margin-left:12px;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.12)}
    svg{fill:none;stroke-width:2;stroke-linecap:round}
  </style>${await page.evaluate(() => [...document.querySelectorAll('style')].map((s) => s.outerHTML).join(''))}</head><body>
    <div class="t"><div class="k"><svg viewBox="0 0 24 24" width="34" height="34"><path d="M5 4v16M9.5 4v16M14 4v16M18.5 4v16" stroke="#17191c"/><path d="M2.5 17 21 7" stroke="#0b6bcb"/></svg>Tally</div>
    <h1>Numbers people can read.</h1><p>Accessible, animated data-display components for React. Copy and paste, or one shadcn command.</p></div>
    <img src="data:image/png;base64,${img}" alt=""></body></html>`)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: `${out}/social.png` })
  await page.close()
}

await browser.close()
console.log('screenshots written to', out)
