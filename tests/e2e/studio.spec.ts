import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
const textbox = (p: Page) => p.getByRole('textbox', { name: 'Caption text' })
const button = (p: Page, name: string) =>
  p.getByRole('button', { name, exact: true })
const dialog = (p: Page) => p.getByRole('dialog')
async function raw(p: Page) {
  await button(p, 'Code').click()
  return p.getByRole('textbox', { name: 'Game formatting' }).inputValue()
}
async function nav(p: Page, name: string) {
  await p
    .getByRole('navigation')
    .getByRole('link', { name, exact: true })
    .click()
}
test.beforeEach(async ({ page }) => {
  await page.goto('./')
  await expect(textbox(page)).toBeVisible()
})
test('range styling, replacement, undo/redo, multiline and raw export', async ({
  page,
}) => {
  const e = textbox(page)
  await button(page, 'Clear caption').click()
  await dialog(page)
    .getByRole('button', { name: 'Clear caption', exact: true })
    .click()
  await e.fill('Red Moon')
  await e.evaluate((el) => {
    el.focus()
    const r = document.createRange()
    const t = el.querySelector('p')!.firstChild!
    r.setStart(t, 0)
    r.setEnd(t, 3)
    const sel = window.getSelection()!
    sel.removeAllRanges()
    sel.addRange(r)
    document.dispatchEvent(new Event('selectionchange'))
  })
  expect(await page.evaluate(() => getSelection()?.toString())).toBe('Red')
  await button(page, 'Solid color').click()
  await page.getByLabel('HEX color').fill('#ff0000')
  await button(page, 'Apply color').click()
  expect(await raw(page)).toBe('<#F00>Red<#432> Moon')
  await button(page, 'Visual').click()
  await button(page, 'Undo').click()
  expect(await raw(page)).toBe('Red Moon')
  await button(page, 'Visual').click()
  await button(page, 'Redo').click()
  expect(await raw(page)).toContain('<#F00>Red')
  const code = page.getByRole('textbox', { name: 'Game formatting' })
  await code.fill('North<br><#ABC>South')
  await button(page, 'Visual').click()
  await expect(e).toHaveText('North\nSouth')
  await e.press('End')
  await e.press('Backspace')
  await e.press('Enter')
  await page.keyboard.insertText('Moon')
  expect(await raw(page)).toContain('Sout<br>Moon')
})
test('gradient controls and optimizer preserve text and obey budget', async ({
  page,
}) => {
  const text = 'A garden beneath the starlight'
  await textbox(page).fill(text)
  await button(page, 'Gradients').click()
  await button(page, 'Peach glow').click()
  await button(page, 'Customize').click()
  await button(page, 'Add stop').click()
  await page
    .getByRole('spinbutton', { name: 'Transitions', exact: true })
    .fill('25')
  await button(page, 'Reverse gradient').click()
  await button(page, 'Apply gradient').click()
  await expect(button(page, 'Copy caption')).toBeDisabled()
  await button(page, 'Optimize').click()
  await page.getByLabel('Allow approximate shorthand colors').check()
  await button(page, 'Apply optimization').click()
  await expect(button(page, 'Copy caption')).toBeEnabled()
  await expect(page.locator('.post-paper .words')).toHaveText(text)
  expect((await raw(page)).length).toBeLessThanOrEqual(92)
})
test('cursor insertion, favorite symbols and frames', async ({ page }) => {
  const e = textbox(page)
  await e.fill('AB')
  await e.press('ArrowLeft')
  await button(page, 'Symbols').click()
  const picker = page.getByRole('region', { name: 'Quick symbols' })
  const symbol = picker.locator('.quick-grid button').first()
  const glyph = await symbol.innerText()
  await symbol.click()
  await expect(picker).toHaveCount(0)
  await expect(e).toBeFocused()
  await expect(e).toHaveText('A' + glyph + 'B')
  await button(page, 'Frames').click()
  await page.getByLabel('Opening', { exact: true }).fill('[')
  await page.getByLabel('Closing', { exact: true }).fill(']')
  await button(page, 'Apply frame').click()
  await expect(e).toHaveText('[A' + glyph + 'B]')
  await button(page, 'Undo').click()
  await expect(e).toHaveText('A' + glyph + 'B')
  await button(page, 'Symbols').click()
  await button(page, 'All symbols').click()
  const first = page.locator('.symbol-item').first()
  await first.getByRole('button', { name: /^Favorite / }).click()
  await page.getByLabel('Symbol category').selectOption('Favorites')
  await expect(page.locator('.symbol-item')).toHaveCount(1)
})
test('saved creations, draft restore, library export and safe merge', async ({
  page,
}) => {
  await textbox(page).fill('My spring garden')
  await button(page, 'Save creation').click()
  await page.getByLabel('Creation name').fill('Spring')
  await dialog(page).getByRole('button', { name: 'Save creation' }).click()
  await expect(dialog(page)).toHaveCount(0)
  await page.reload()
  await expect(textbox(page)).toHaveText('My spring garden')
  await nav(page, 'My creations')
  await expect(
    page.getByRole('heading', { name: 'Spring', exact: true }),
  ).toBeVisible()
  await button(page, 'Duplicate Spring').click()
  await expect(page.getByRole('heading', { name: 'Spring copy' })).toBeVisible()
  const dl = page.waitForEvent('download')
  await button(page, 'Export').click()
  const file = await (await dl).path()
  await page.getByLabel('Import library file').setInputFiles(file!)
  await button(page, 'Merge library').click()
  await expect(page.locator('.template-item')).toHaveCount(2)
  await button(page, 'Delete Spring copy').click()
  await dialog(page).getByRole('button', { name: 'Delete creation' }).click()
  await expect(page.locator('.template-item')).toHaveCount(1)
  await button(page, 'Open in editor').click()
  await expect(textbox(page)).toHaveText('My spring garden')
})
test('templates, favorites, and share links preserve existing draft', async ({
  page,
}) => {
  await nav(page, 'Templates')
  await page.getByLabel('Search templates').fill('Market welcome')
  await page
    .getByRole('button', { name: 'Favorite Market welcome', exact: true })
    .click()
  await button(page, 'Customize').click()
  await dialog(page)
    .getByRole('textbox', { name: 'Caption', exact: true })
    .fill('Visitors welcome')
  await button(page, 'Open in editor').click()
  await expect(textbox(page)).toHaveText('Visitors welcome')
  await button(page, 'Share').click()
  const url = await page.getByLabel('Creation link').inputValue()
  await button(page, 'Close dialog').click()
  await textbox(page).fill('My existing draft')
  await page.goto(url)
  await expect(dialog(page)).toContainText('Visitors welcome')
  await button(page, 'Keep current draft').click()
  await expect(textbox(page)).toHaveText('My existing draft')
  await page.goto(url)
  await button(page, 'Open shared caption').click()
  await expect(textbox(page)).toHaveText('Visitors welcome')
  await nav(page, 'My creations')
  await expect(page.locator('.template-item .words')).toHaveText(
    'My existing draft',
  )
})
test('local screenshot extraction, palette saving and gradient application', async ({
  page,
}) => {
  await button(page, 'Extract a palette').click()
  await page
    .getByLabel('Upload screenshot')
    .setInputFiles('public/brand/icon-192.png')
  await expect(page.locator('.color-chip').first()).toBeVisible()
  await page.getByLabel('Palette size').selectOption('3')
  await expect(page.locator('.color-chip')).toHaveCount(3)
  await page.getByLabel('Palette name').fill('Orbit colors')
  await button(page, 'Save palette').click()
  await button(page, 'Use as gradient').click()
  await button(page, 'Apply gradient').click()
  await expect(page.locator('.post-paper .words>span').first()).toHaveAttribute(
    'style',
    /color/,
  )
  await nav(page, 'My creations')
  await page.getByLabel('Library filter').selectOption('Custom assets')
  await expect(button(page, 'Orbit colors · palette')).toBeVisible()
})
test('invalid raw, oversized plain text and malformed share safely rejected', async ({
  page,
}) => {
  await button(page, 'Code').click()
  const code = page.getByLabel('Game formatting')
  await code.fill('<unknown>hello')
  await expect(page.getByRole('alert')).toContainText('Unsupported')
  await expect(button(page, 'Copy caption')).toBeDisabled()
  await button(page, 'Discard invalid edits').click()
  await code.fill('a'.repeat(93))
  await expect(button(page, 'Copy caption')).toBeDisabled()
  await expect(button(page, 'Copy raw output (override budget)')).toBeEnabled()
  await page.goto('./#/share/!')
  await expect(page.getByRole('status')).toContainText('share link')
  await expect(page.locator('script[src*="unknown"]')).toHaveCount(0)
})
test('production navigation, manifest and full offline reload', async ({
  page,
  context,
}) => {
  const scope = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready
    if (!navigator.serviceWorker.controller)
      await new Promise<void>((r) =>
        navigator.serviceWorker.addEventListener(
          'controllerchange',
          () => r(),
          { once: true },
        ),
      )
    return reg.scope
  })
  expect(scope).toContain('/petit-studio/')
  const manifest = await page.evaluate(
    async () => await (await fetch('manifest.webmanifest')).json(),
  )
  expect(manifest.scope).toBe('./')
  await nav(page, 'Palettes')
  await context.setOffline(true)
  await page.reload()
  await expect(
    page.getByRole('heading', { name: 'Palettes', exact: true }),
  ).toBeVisible()
  await nav(page, 'Editor')
  await textbox(page).fill('Offline garden')
  await button(page, 'Extract a palette').click()
  await page
    .getByLabel('Upload screenshot')
    .setInputFiles('public/brand/icon-192.png')
  await expect(page.locator('.color-chip').first()).toBeVisible()
})
test('theme persistence, system changes, mobile navigation and responsive widths', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.getByLabel('Theme', { exact: true }).selectOption('Dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByLabel('Theme', { exact: true }).selectOption('System')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  const tabs = page.getByRole('group', { name: 'Styling tools' })
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 844 })
    await expect(tabs.locator('button .tool-icon:visible')).toHaveCount(4)
    expect(await tabs.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    )
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
  }
  await page.setViewportSize({ width: 375, height: 812 })
  for (const name of ['Gradients', 'Frames', 'Templates', 'Solid color']) {
    const tab = tabs.getByRole('button', { name, exact: true })
    await tab.click()
    await expect(tab).toHaveAttribute('aria-pressed', 'true')
  }
  await button(page, 'Open navigation').click()
  await nav(page, 'Symbols')
  await expect(page.getByLabel('Search symbols')).toBeVisible()
})
test('illustrated header destinations work in desktop and compact navigation', async ({
  page,
}) => {
  const menu = page.getByRole('navigation', { name: 'Main navigation' })
  for (const name of [
    'Editor',
    'Palettes',
    'Symbols',
    'Templates',
    'My creations',
  ]) {
    const link = menu.getByRole('link', { name, exact: true })
    await expect(link.locator('.header-icon')).toBeVisible()
    await expect(link.locator('svg')).toHaveAttribute('aria-hidden', 'true')
    await link.click()
    await expect(link).toHaveAttribute('aria-current', 'page')
  }
  for (const width of [961, 960, 768, 320]) {
    await page.setViewportSize({ width, height: 844 })
    if (width > 960) {
      await expect(menu).toBeVisible()
      continue
    }
    await button(page, 'Open navigation').click()
    await expect(menu.getByRole('link', { name: 'My creations' })).toBeFocused()
    await expect(menu.locator('.header-icon:visible')).toHaveCount(5)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(button(page, 'Open navigation')).toBeFocused()
  }
})

test('clipboard action outputs the canonical game text', async ({
  page,
  context,
  browserName,
}) => {
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await textbox(page).fill('Copy test')
    await button(page, 'Clear formatting').click()
    await button(page, 'Copy caption').click()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'Copy test',
    )
  } else {
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: undefined,
      })
    })
    await button(page, 'Copy caption').click()
    await expect(page.getByLabel('Formatted text to copy')).toHaveValue(
      /<#759>/,
    )
  }
})
test('editor accessibility in both themes', async ({ page }) => {
  for (const theme of ['Light', 'Dark']) {
    await page.getByLabel('Theme', { exact: true }).selectOption(theme)
    const a = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    expect(
      a.violations.map((v) => ({
        rule: v.id,
        targets: v.nodes.map((n) => n.target),
      })),
    ).toEqual([])
  }
})

test('budget-fit gradient, plain-text paste and keyboard history', async ({
  page,
}) => {
  const e = textbox(page)
  await e.fill('Join the harvest under a little moon tonight')
  await button(page, 'Gradients').click()
  await button(page, 'Customize').click()
  await page
    .getByRole('spinbutton', { name: 'Transitions', exact: true })
    .fill('30')
  await page
    .getByRole('checkbox', { name: 'Fit transitions to the caption budget' })
    .check()
  await button(page, 'Apply gradient').click()
  await expect(button(page, 'Copy caption')).toBeEnabled()
  expect((await raw(page)).length).toBeLessThanOrEqual(92)
  await button(page, 'Visual').click()
  await button(page, 'Select all text').click()
  await e.evaluate((el) => {
    const data = new DataTransfer()
    data.setData('text/plain', 'Rain\nflowers')
    data.setData('text/html', '<b>Different rich content</b>')
    const event = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'clipboardData', { value: data })
    el.dispatchEvent(event)
  })
  await expect(e).toHaveText('Rain\nflowers')
  await button(page, 'Select all text').click()
  await button(page, 'Solid color').click()
  await page.getByLabel('HEX color').fill('#558855')
  await button(page, 'Apply color').click()
  expect(await raw(page)).toBe('<#585>Rain<br>flowers')
  await button(page, 'Visual').click()
  await e.press('ControlOrMeta+z')
  await expect
    .poll(() => e.locator('span[style*="85, 136, 85"]').count())
    .toBe(0)
})
test('failed file imports leave the editor and library usable', async ({
  page,
}) => {
  await button(page, 'Extract a palette').click()
  await page.getByLabel('Upload screenshot').setInputFiles({
    name: 'broken.png',
    mimeType: 'image/png',
    buffer: Buffer.from('not an image'),
  })
  await expect(page.getByRole('alert')).toBeVisible()
  await button(page, 'Close dialog').click()
  await nav(page, 'My creations')
  await page.getByLabel('Import library file').setInputFiles({
    name: 'invalid.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"version":99}'),
  })
  await expect(page.getByRole('status')).toContainText('Import failed')
  await nav(page, 'Editor')
  await expect(textbox(page)).toContainText('Meet me among the stars')
})

test('color successive words, switch typing ink and explicitly color the full caption', async ({
  page,
}) => {
  const e = textbox(page)
  await button(page, 'Code').click()
  await page.getByLabel('Game formatting').fill('Red Moon')
  await button(page, 'Visual').click()
  async function placeAt(index: number) {
    await e.evaluate((el, offset) => {
      el.focus()
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      let n: Node | null,
        remaining = offset
      while ((n = walker.nextNode())) {
        if (remaining <= n.textContent!.length) {
          const r = document.createRange()
          r.setStart(n, remaining)
          r.collapse(true)
          const s = getSelection()!
          s.removeAllRanges()
          s.addRange(r)
          document.dispatchEvent(new Event('selectionchange'))
          return
        }
        remaining -= n.textContent!.length
      }
    }, index)
  }
  await page.getByLabel('Color target').selectOption('Word or selection')
  await placeAt(1)
  await page.getByLabel('HEX color').fill('#ff0000')
  await button(page, 'Apply color').click()
  expect(await raw(page)).toBe('<#F00>Red<#432> Moon')
  await button(page, 'Visual').click()
  await placeAt(6)
  await page.getByLabel('HEX color').fill('#0000ff')
  await button(page, 'Apply color').click()
  expect(await raw(page)).toBe('<#F00>Red<#432> <#00F>Moon')
  await button(page, 'Visual').click()
  await placeAt(8)
  await page.getByLabel('Color target').selectOption('Typing or selection')
  await page.getByLabel('HEX color').fill('#00ff00')
  await button(page, 'Apply color').click()
  await expect(e).toBeFocused()
  await page.keyboard.insertText(' Garden')
  expect(await raw(page)).toContain('<#0F0> Garden')
  await button(page, 'Visual').click()
  await page.getByLabel('Color target').selectOption('Whole caption')
  await button(page, 'Apply color').click()
  expect(await raw(page)).toBe('<#0F0>Red Moon Garden')
})
test('default ink changes between letters without recoloring the surrounding word', async ({
  page,
}) => {
  const e = textbox(page)
  await button(page, 'Code').click()
  await page.getByLabel('Game formatting').fill('Stlight')
  await button(page, 'Visual').click()
  const point = await e.evaluate((el) => {
    const boundary = document.createRange()
    boundary.setStart(el.querySelector('p')!.firstChild!, 2)
    boundary.collapse(true)
    const caret = boundary.getBoundingClientRect(),
      box = el.getBoundingClientRect()
    return {
      x: caret.left - box.left,
      y: caret.top - box.top + caret.height / 2,
    }
  })
  await e.click({ position: point })
  expect(await e.evaluate(() => getSelection()?.focusOffset)).toBe(2)
  await expect(page.getByLabel('Color target')).toHaveValue(
    'Typing or selection',
  )
  await button(page, 'Apply Red #ff0000').click()
  await expect(e).toBeFocused()
  await expect(e).toHaveText('Stlight')
  await page.keyboard.type('a')
  await button(page, 'Apply Blue #0000ff').click()
  await expect(e).toBeFocused()
  await page.keyboard.type('r')
  await expect(e).toHaveText('Starlight')
  expect(await raw(page)).toBe('St<#F00>a<#00F>r<#432>light')
})

test('compact counter, screenshot and theme-specific creator marks', async ({
  page,
}) => {
  const summary = page.locator('.budget-summary summary')
  await expect(summary).toContainText('remaining')
  await expect(page.locator('.count-details')).toBeHidden()
  await summary.click()
  await expect(page.locator('.count-details')).toContainText('Formatting')
  await expect(page.locator('.preview .live')).toHaveCount(0)
  await expect(
    page.locator('.preview a[href*="epicgames.com"], .post-star'),
  ).toHaveCount(0)
  await expect(page.locator('.post-head img')).toHaveAttribute(
    'src',
    /minicorner-pinwheel\.webp$/,
  )
  const pinwheel = page.locator('.post-head img')
  await expect
    .poll(() =>
      pinwheel.evaluate((img: HTMLImageElement) => [
        img.naturalWidth,
        img.naturalHeight,
      ]),
    )
    .toEqual([125, 113])
  await expect(page.locator('.section-icon')).toHaveCount(3)
  await page.evaluate(() => document.fonts.ready)
  expect(
    await page
      .locator('h2')
      .first()
      .evaluate((el) => getComputedStyle(el).fontFamily),
  ).toContain('Bricolage Grotesque')
  expect(
    await page
      .locator('.scene')
      .evaluate((el) => getComputedStyle(el).backgroundImage),
  ).toContain('planet-village.webp')
  for (const mode of ['Light', 'Dark']) {
    await page.getByLabel('Theme', { exact: true }).selectOption(mode)
    await expect(page.locator('footer .jd-' + mode.toLowerCase())).toBeVisible()
    await expect(page.locator('footer img[alt="JD"]:visible')).toHaveCount(1)
  }
  await page.setViewportSize({ width: 320, height: 730 })
  await button(page, 'Symbols').click()
  const picker = page.getByRole('region', { name: 'Quick symbols' })
  await expect(picker).toBeVisible()
  const box = await picker.boundingBox()
  expect(box!.x + box!.width).toBeLessThanOrEqual(320)
  await page.keyboard.press('Escape')
  await expect(button(page, 'Symbols')).toBeFocused()
})

test('basic palette, scoped gradients and long frame samples', async ({
  page,
}) => {
  await expect(
    page.getByRole('combobox', { name: 'Palette', exact: true }),
  ).toHaveValue('Basic')
  await expect(button(page, 'Apply Red #ff0000')).toBeVisible()
  await button(page, 'Build a palette').click()
  await expect(page.getByLabel('Palette name')).toBeVisible()
  const editor = textbox(page)
  await button(page, 'Code').click()
  await page.getByLabel('Game formatting').fill('Moon River')
  await button(page, 'Visual').click()
  await editor.press('End')
  await editor.press('ArrowLeft')
  await button(page, 'Gradients').click()
  const target = page.getByLabel('Color target')
  await target.selectOption('Selection only')
  await button(page, 'Apply gradient').click()
  await expect(page.getByRole('status')).toContainText('Select text')
  await target.selectOption('Word or selection')
  await button(page, 'Apply gradient').click()
  expect(await raw(page)).toMatch(/^Moon <#[^>]+>R/)
  await button(page, 'Visual').click()
  await target.selectOption('Whole caption')
  await button(page, 'Apply gradient').click()
  expect(await raw(page)).toMatch(/^<#[^>]+>M/)
  await button(page, 'Visual').click()
  const longWord = 'asdasd'.repeat(30)
  await editor.fill(longWord)
  await button(page, 'Frames').click()
  for (const width of [1920, 900, 390, 320]) {
    await page.setViewportSize({ width, height: 850 })
    const cards = page.locator('.frame-item')
    expect(await cards.count()).toBeGreaterThan(0)
    expect(
      await cards.evaluateAll((items) =>
        items.every((item) => {
          const sample = item.querySelector('strong')!
          const tail = sample.lastElementChild!.getBoundingClientRect()
          return (
            sample.scrollWidth <= sample.clientWidth + 1 &&
            tail.width > 0 &&
            tail.right <= item.getBoundingClientRect().right
          )
        }),
      ),
    ).toBe(true)
  }
  await page.locator('.frame-item').first().getByRole('button').first().click()
  await expect(editor).toContainText(longWord)
})

test('multi-character symbols fit beside labels and insert intact from both pickers', async ({
  page,
}) => {
  await nav(page, 'Symbols')
  await page.getByLabel('Only tested symbols').uncheck()
  for (const width of [1440, 700, 390, 320]) {
    await page.setViewportSize({ width, height: 850 })
    const overflow = await page.locator('.symbol-item').evaluateAll((cards) =>
      cards.flatMap((card) => {
        const glyph = card.querySelector('strong')!
        const range = document.createRange()
        range.selectNodeContents(glyph)
        const rects = range.getClientRects()
        const text = range.getBoundingClientRect()
        const name = card.querySelector('b')!.getBoundingClientRect()
        const actions = card.querySelector('.buttons')!.getBoundingClientRect()
        return rects.length &&
          text.height <= glyph.getBoundingClientRect().height + 1 &&
          text.left >= card.getBoundingClientRect().left &&
          text.right <= name.left &&
          name.right <= actions.left &&
          actions.right <= card.getBoundingClientRect().right + 1
          ? []
          : [glyph.textContent]
      }),
    )
    expect(overflow).toEqual([])
  }
  const faces = [
    ['Quiet smile', '(•‿•)'],
    ['Heart eyes', '(｡♥‿♥｡)'],
  ]
  for (const [name] of faces) await button(page, 'Insert ' + name).click()
  // The compact picker includes recently inserted symbols.
  await page.setViewportSize({ width: 1440, height: 900 })
  await nav(page, 'Editor')
  await expect(textbox(page)).toContainText('(•‿•)(｡♥‿♥｡)')
  await page.setViewportSize({ width: 320, height: 850 })
  for (const [name, value] of faces) {
    await button(page, 'Symbols').click()
    const choice = page
      .getByRole('region', { name: 'Quick symbols' })
      .getByRole('button', { name: 'Insert ' + name })
    expect(
      await choice.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true)
    await choice.click()
    await expect(textbox(page)).toContainText(value)
  }
  await expect(textbox(page)).toContainText('(•‿•)(｡♥‿♥｡)(•‿•)(｡♥‿♥｡)')
})

test('narrow palette cards and custom template fields contain long text', async ({
  page,
}) => {
  const name = 'Starry'.repeat(15)
  await nav(page, 'Palettes')
  await page.getByLabel('Gradient name').fill(name)
  await button(page, 'Save gradient').click()
  await expect(button(page, name)).toBeVisible()
  for (const width of [280, 320, 390, 701, 851]) {
    await page.setViewportSize({ width, height: 850 })
    const cards = page.locator('.gradient-tile:visible')
    expect(
      await cards.evaluateAll((items) =>
        items.every((card) => {
          const label = card.querySelector('.preset > span:last-child')!
          const heart = card.querySelector('.favorite')!
          return (
            label.scrollWidth <= label.clientWidth + 1 &&
            heart.getBoundingClientRect().bottom <=
              label.getBoundingClientRect().top
          )
        }),
      ),
    ).toBe(true)
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
  }
  await page.goto('./#/templates')
  await page.setViewportSize({ width: 320, height: 850 })
  await page
    .locator('.template-item')
    .first()
    .getByRole('button', { name: 'Customize' })
    .click()
  const modal = dialog(page)
  await modal.locator('textarea').fill('{' + name + '}')
  await expect(modal.getByRole('textbox', { name, exact: true })).toBeVisible()
  expect(
    await modal.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBe(true)
})
