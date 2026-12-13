import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import registry from '../registry.json' with { type: 'json' }

const components = registry.items.filter((i) => i.type === 'registry:ui')
const url = (path: string) => (path === '/' ? './' : `.${path}/`)
const pages = ['/', '/docs/installation', '/docs/theming', ...components.map((c) => `/docs/${c.name}`)]

async function check(page: Page) {
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`)).toEqual([])
  // innerWidth grows with wide content on mobile, so compare with the real viewport too.
  const width = page.viewportSize()!.width
  expect(await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth])).toEqual([width, width])
}

for (const scheme of ['light', 'dark'] as const) {
  for (const path of pages) {
    test(`${path} passes axe and never scrolls sideways (${scheme})`, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
      await page.goto(url(path))
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await check(page)
      expect(errors).toEqual([])
    })
  }
}

test('every component page has a preview, props table and install command', async ({ page }) => {
  for (const c of components) {
    await page.goto(`./docs/${c.name}/`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(c.title)
    await expect(page.getByRole('region', { name: `${c.title.replace(/ /g, '')} props` })).toBeVisible()
    await expect(page.getByText(`npx shadcn@latest add https://atharv1414.github.io/tally/r/${c.name}.json`)).toBeVisible()
  }
})

test('the page title and focus follow the route', async ({ page }) => {
  await page.goto('./docs/installation/')
  await expect(page).toHaveTitle('Installation | Tally')
  const menu = page.getByRole('button', { name: 'Menu' })
  if (await menu.isVisible()) {
    await menu.click()
    await expect(menu).toHaveAttribute('aria-expanded', 'true')
  }
  await page.getByRole('navigation', { name: 'Docs' }).getByRole('link', { name: 'Sparkline' }).click()
  await expect(page).toHaveTitle('Sparkline: accessible React component | Tally')
  await expect(page.locator('main')).toBeFocused()
})

test('prop controls change the live preview and the usage code', async ({ page }) => {
  await page.goto('./docs/delta/')
  const preview = page.locator('.demo__preview')
  await expect(preview).toContainText('up 12.4%')
  await page.getByLabel('goodWhen').selectOption('down')
  await expect(preview.locator('.tally-delta')).toHaveClass(/tally-delta--bad/)
  await page.getByLabel('period').fill('vs yesterday')
  await expect(preview).toContainText('vs yesterday')
  await expect(page.locator('.code').first()).toContainText('goodWhen="down"')
  await page.getByRole('button', { name: 'Reset props' }).click()
  await expect(preview).toContainText('vs last week')
})

test('copy buttons put the code on the clipboard', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('./docs/progress-ring/')
  await page.getByRole('button', { name: 'Copy Terminal' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Copied to clipboard' })).toBeAttached()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'npx shadcn@latest add https://atharv1414.github.io/tally/r/progress-ring.json',
  )
})

test('install tabs and source tabs work with the keyboard', async ({ page }) => {
  await page.goto('./docs/bar-list/')
  const tab = page.getByRole('tab', { name: 'shadcn CLI' })
  await tab.focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Copy and paste' })).toBeFocused()
  await expect(page.getByRole('tab', { name: 'Copy and paste' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('tabpanel').getByText('bar-list.tsx source')).toHaveCount(0)
  await expect(page.getByLabel('bar-list.tsx source')).toContainText('export function BarList')
})

test('the activity grid is one tab stop and moves with arrow keys', async ({ page }) => {
  await page.goto('./docs/activity-grid/')
  const grid = page.getByRole('grid', { name: 'Commits, last 6 months' })
  await grid.locator('[tabindex="0"]').focus()
  await expect(page.locator('.tally-heat__tip')).toContainText('on Friday, 11 December 2026')
  await page.keyboard.press('ArrowUp')
  await expect(page.locator('.tally-heat__tip')).toContainText('on Thursday, 10 December 2026')
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('.tally-heat__tip')).toContainText('on Thursday, 3 December 2026')
  expect(await grid.locator('[tabindex="0"]').count()).toBe(1)
})

test('an interactive sparkline reads out each point', async ({ page }) => {
  await page.goto('./docs/sparkline/')
  const slider = page.getByRole('slider', { name: 'Visits, last 30 days' })
  await slider.focus()
  await page.keyboard.press('Home')
  await expect(slider).toHaveAttribute('aria-valuetext', /^Day 1: /)
  await page.keyboard.press('ArrowRight')
  await expect(slider).toHaveAttribute('aria-valuenow', '2')
})

test('the home dashboard can pause its updates', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('./')
  const pause = page.getByRole('button', { name: 'Pause updates' })
  await pause.click()
  await expect(page.getByRole('button', { name: 'Resume updates' })).toHaveAttribute('aria-pressed', 'true')
})

test('updates start paused when reduced motion is on', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await expect(page.getByRole('button', { name: 'Resume updates' })).toBeVisible()
})

test('the theme button cycles and is remembered before first paint', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('./')
  await page.getByRole('button', { name: /^Theme: system/ }).click()
  await page.getByRole('button', { name: /^Theme: light/ }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(14, 15, 17)')
})

test('the registry serves valid shadcn items with inlined source', async ({ request }) => {
  const index = await (await request.get('./r/registry.json')).json()
  expect(index.items.map((i: { name: string }) => i.name)).toContain('stat-card')
  for (const c of registry.items) {
    const res = await request.get(`./r/${c.name}.json`)
    expect(res.ok()).toBe(true)
    const item = await res.json()
    expect(item.$schema).toBe('https://ui.shadcn.com/schema/registry-item.json')
    for (const f of item.files) {
      expect(f.content.length).toBeGreaterThan(50)
      expect(f.target).toMatch(/^@components\/tally\//)
    }
  }
})

test('pages are prerendered: content and metadata arrive without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('./docs/threshold-meter/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Threshold Meter')
  await expect(page.getByRole('meter', { name: 'CPU load' })).toHaveAttribute('aria-valuetext', '72%, normal')
  await expect(page).toHaveTitle('Threshold Meter: accessible React component | Tally')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://atharv1414.github.io/tally/docs/threshold-meter/')
  await context.close()
})

test('hydration is clean on every page', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  for (const path of pages) {
    await page.goto(url(path))
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  }
  expect(errors).toEqual([])
})

test('links navigate without a full page load', async ({ page }) => {
  await page.goto('./')
  await page.evaluate(() => ((window as unknown as { marker: number }).marker = 1))
  await page.getByRole('link', { name: /^Activity Grid/ }).click()
  await expect(page).toHaveURL(/\/docs\/activity-grid\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Activity Grid')
  expect(await page.evaluate(() => (window as unknown as { marker?: number }).marker)).toBe(1)
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Numbers people can read.')
})

test('old #/ links still work', async ({ page }) => {
  await page.goto('./#/docs/delta')
  await expect(page).toHaveURL(/\/docs\/delta\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Delta')
})

test('unknown paths get a not-found page, and the sitemap lists every page', async ({ page, request }) => {
  const sitemap = await (await request.get('./sitemap.xml')).text()
  for (const path of pages) expect(sitemap).toContain(`https://atharv1414.github.io/tally${path === '/' ? '/' : `${path}/`}<`)
  expect(await (await request.get('./robots.txt')).text()).toContain('Sitemap: https://atharv1414.github.io/tally/sitemap.xml')
  await page.goto('./docs/no-such-thing/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
})
