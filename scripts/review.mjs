// Capture the release views from the production preview. Start pnpm preview first.
import { chromium } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir, writeFile } from 'node:fs/promises'
const url = process.env.REVIEW_URL ?? 'http://127.0.0.1:4173/petit-studio/'
const browser = await chromium.launch()
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  colorScheme: 'light',
})
const page = await ctx.newPage()
await mkdir('docs/screenshots', { recursive: true })
await mkdir('.artifacts/review', { recursive: true })
const errors = [],
  audits = []
page.on('pageerror', (e) => errors.push(e.message))
const capture = async (name, directory = '.artifacts/review') => {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({
    path: directory + '/' + name + '.png',
    fullPage: true,
  })
}
const audit = async (section) => {
  const a = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze()
  audits.push({
    section,
    violations: a.violations.map((v) => ({
      rule: v.id,
      impact: v.impact,
      nodes: v.nodes.map((x) => ({
        target: x.target,
        summary: x.failureSummary,
      })),
    })),
  })
}
try {
  await page.goto(url)
  await page.getByLabel('Caption text').waitFor()
  await page.evaluate(() => document.fonts.ready)
  await capture('desktop-light', 'docs/screenshots')
  await audit('editor light')
  const metrics = await page.evaluate(async () => {
    const entries = performance.getEntriesByType('navigation'),
      nav = entries[0]
    const paint = performance
      .getEntriesByType('paint')
      .map((p) => ({ name: p.name, ms: Math.round(p.startTime) }))
    return {
      engine: navigator.userAgent,
      viewport: [innerWidth, innerHeight],
      navigationMs: Math.round(nav.duration),
      paint,
      resources: performance.getEntriesByType('resource').map((r) => ({
        file: new URL(r.name).pathname.split('/').pop(),
        bytes: r.transferSize,
      })),
    }
  })
  await page.getByLabel('Theme', { exact: true }).selectOption('Dark')
  await capture('desktop-dark', 'docs/screenshots')
  await audit('editor dark')
  await page.setViewportSize({ width: 390, height: 844 })
  await capture('mobile-dark', 'docs/screenshots')
  await page.getByLabel('Theme', { exact: true }).selectOption('Light')
  await capture('mobile-light', 'docs/screenshots')
  await audit('mobile light')
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await capture('mobile-navigation')
  await audit('mobile navigation')
  await page.keyboard.press('Escape')
  await page.setViewportSize({ width: 1440, height: 1000 })
  const b = (n) => page.getByRole('button', { name: n, exact: true })
  await b('Symbols').click()
  await capture('quick-symbols')
  await audit('quick symbols')
  await page.keyboard.press('Escape')
  await b('Gradients').click()
  await b('Customize').click()
  await capture('gradient-studio')
  await audit('gradient controls')
  await b('Extract a palette').click()
  await page
    .getByLabel('Upload screenshot')
    .setInputFiles('public/planet-village.webp')
  await page.locator('.color-chip').first().waitFor()
  await capture('extractor')
  await audit('extractor')
  await b('Close dialog').click()
  for (const [button, filename] of [
    ['Save creation', 'save-dialog'],
    ['Share', 'share-dialog'],
    ['Optimize', 'optimizer'],
  ]) {
    await b(button).click()
    await capture(filename)
    await audit(filename)
    await b('Close dialog').click()
  }
  for (const name of ['Palettes', 'Symbols', 'Templates', 'My creations']) {
    await page
      .getByRole('navigation')
      .getByRole('link', { name, exact: true })
      .click()
    await page.getByRole('heading', { name, level: 1, exact: true }).waitFor()
    await capture(name.replace(' ', '-').toLowerCase())
    await audit(name)
  }
  await b('Compatibility and help').click()
  await capture('compatibility')
  await audit('help')
  await writeFile(
    '.artifacts/review/findings.json',
    JSON.stringify({ metrics, errors, audits }, null, 2),
  )
  console.log(
    JSON.stringify(
      {
        errors,
        audits: audits.map((a) => [a.section, a.violations.map((v) => v.rule)]),
        metrics,
      },
      null,
      2,
    ),
  )
} finally {
  await browser.close()
}
