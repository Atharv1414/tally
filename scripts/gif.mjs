// Records docs/hero.gif: the top of the home dashboard updating a few times.
// Needs a built site being served: SHOT_URL defaults to http://localhost:4173/.
import { writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import gifenc from 'gifenc'
import pngjs from 'pngjs'

const { GIFEncoder, applyPalette, quantize } = gifenc
const { PNG } = pngjs

const url = process.env.SHOT_URL || 'http://localhost:4173/'
const out = process.env.GIF_OUT || 'docs/hero.gif'
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL })
const page = await browser.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 1, colorScheme: 'light' })
await page.clock.install()
await page.goto(url)
await page.evaluate(() => document.fonts.ready)
await page.addStyleTag({ content: '.dash { border-radius: 0 !important; border: 0 !important; }' })
const target = page.locator('.dash')
const box = await target.boundingBox()
// The head and the first row of cards.
const firstRow = await page.locator('.dash__grid > *').first().boundingBox()
const clip = { x: box.x, y: box.y, width: box.width, height: firstRow.y + firstRow.height - box.y + 10 }

const frames = []
async function grab(ms) {
  const t0 = Date.now()
  const png = PNG.sync.read(await page.screenshot({ clip }))
  await new Promise((r) => setTimeout(r, Math.max(0, 70 - (Date.now() - t0))))
  const delay = ms ?? Date.now() - t0
  const last = frames[frames.length - 1]
  // A frame identical to the last one only extends its time on screen.
  if (last && last.png.data.equals(png.data)) last.delay += delay
  else frames.push({ png, delay })
}

await grab(900)
for (let i = 0; i < 4; i++) {
  await page.clock.runFor(2600) // fire the dashboard's update timer
  const end = Date.now() + 900
  while (Date.now() < end) await grab()
  frames[frames.length - 1].delay = 900
}

const { width, height } = frames[0].png
const palette = quantize(new Uint8Array(frames[0].png.data), 256)
const gif = GIFEncoder()
for (const f of frames) {
  const index = applyPalette(new Uint8Array(f.png.data), palette)
  gif.writeFrame(index, width, height, { palette, delay: f.delay })
}
gif.finish()
await writeFile(out, gif.bytes())
await browser.close()
console.log(`${frames.length} frames, ${width}x${height}, ${(gif.bytes().length / 1024).toFixed(0)} kB -> ${out}`)
