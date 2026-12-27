import { test, expect } from '@playwright/test'
import QRCode from 'qrcode'

test.beforeEach(async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
})
test('a check sends no requests, persists no content and shares only advice', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const requests = []
  page.on('request', (r) => requests.push(r.url()))
  const text = 'Urgent, payez 20 DH sur https://private.example/my-secret'
  await page.locator('.field textarea').fill(text)
  await page.locator('.scan .primary').click()
  await expect(page.locator('.verdict h2')).toHaveText('High risk')
  await expect(page.locator('.result')).toHaveClass(/stop/)
  await expect(page.locator('.hosts code')).toHaveText('private.example')
  await expect(page.locator('.result .msg')).toHaveText(text)
  await expect(page.locator('.result .msg mark')).toHaveText([
    'Urgent',
    'payez',
    '20 DH',
    text.slice(text.indexOf('https')),
  ])
  await expect(page.locator('.result .msg .host')).toHaveText('private.example')
  await page.locator('.summary .copy button').click()
  await expect(page.locator('.summary .copy button')).toHaveText('Advice copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).not.toContain('private')
  expect(requests).toEqual([])
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['aman.lang'])
  await page.reload()
  await expect(page.locator('.field textarea')).toHaveValue('')
})
test('link validation, editing and reset', async ({ page }) => {
  await page.locator('.modes button').nth(1).click()
  await expect(page.locator('.modes button').nth(1)).toHaveAttribute('aria-pressed', 'true')
  await page.locator('textarea').fill('not a link')
  await page.locator('.primary').click()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.locator('textarea').fill('https://bank.example@another.example/')
  await page.locator('textarea').press('Enter')
  await expect(page.locator('.hosts code')).toHaveText('another.example')
  await page.locator('.result button').first().click()
  await expect(page.locator('textarea')).toHaveValue(/bank.example/)
  await page.locator('.paste').click()
  await expect(page.locator('textarea')).toHaveValue('')
})
test('QR image decodes without navigating to the embedded address', async ({ page }) => {
  const external = []
  page.on('request', (r) => {
    if (new URL(r.url()).hostname !== '127.0.0.1') external.push(r.url())
  })
  await page.locator('.modes button').nth(3).click()
  const value = 'https://asd.ma.example/pay'
  const buffer = await QRCode.toBuffer(value, { width: 360 })
  await page.locator('input[type=file]').setInputFiles({ name: 'code.png', mimeType: 'image/png', buffer })
  await expect(page.locator('textarea')).toHaveValue(value)
  await page.locator('.primary').click()
  await expect(page.locator('.hosts code')).toHaveText('asd.ma.example')
  expect(external).toEqual([])
})
test('real image OCR uses a local worker and local language packs', async ({ page }) => {
  const requests = []
  page.on('request', (r) => requests.push(r.url()))
  const png = await page.evaluate(() => {
    const c = document.createElement('canvas')
    c.width = 850
    c.height = 160
    const ctx = c.getContext('2d')
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.fillStyle = 'black'
    ctx.font = 'bold 48px Arial'
    ctx.fillText('URGENT PAYEZ 150 DH', 50, 94)
    return c.toDataURL().split(',')[1]
  })
  await page.locator('.modes button').nth(2).click()
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'sample.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') })
  await expect(page.locator('textarea')).toHaveValue(/URGENT/i, { timeout: 30000 })
  await page.locator('.primary').click()
  await expect(page.locator('.verdict h2')).toHaveText('High risk')
  expect(requests.every((url) => url.startsWith('http://127.0.0.1:4180/'))).toBeTruthy()
  for (const lang of ['ara', 'fra', 'eng'])
    expect(requests.some((url) => url.endsWith('/' + lang + '.traineddata.gz'))).toBeTruthy()
})
test('trade, rescue, a guide opened in place and a complete quiz', async ({ page }) => {
  await page.locator('nav a[href="#trade"]').click()
  await page.locator('.choices button').nth(1).click()
  await page.locator('.pair button').nth(1).click()
  await expect(page.locator('.warn')).toBeVisible()
  await page.locator('.actions a').click()
  await page.locator('.step input').first().check()
  await expect(page.locator('.step input').first()).toBeChecked()
  await page.locator('nav a[href="#radar"]').click()
  const guide = page.locator('.guide').first()
  await expect(guide.locator('.more')).toHaveAttribute('inert', '')
  await guide.locator('.row button').click()
  await expect(guide.locator('.row button')).toHaveAttribute('aria-expanded', 'true')
  await expect(guide.locator('.more a')).toHaveAttribute('href', /^https:\/\/consumer\.ftc\.gov\//)
  await guide.locator('.row button').click()
  await expect(guide.locator('.more')).toHaveAttribute('inert', '')
  await page.locator('nav a[href="#family"]').click()
  for (const correct of [1, 0, 1]) {
    await page.locator('.option').nth(correct).click()
    await page.locator('.primary').click()
  }
  await expect(page.locator('.panel h2')).toContainText('3 / 3')
})
test('French marks stay with their word and a sample keeps plain spaces', async ({ page }) => {
  await page.selectOption('select', '0')
  await page.locator('.samples button').nth(1).click()
  expect(await page.locator('.field textarea').inputValue()).toMatch(/^Urgent ! /)
  await page.locator('nav a[href="#trade"]').click()
  await expect(page.locator('.question p')).toHaveCount(3)
  const ends = await page.locator('.question p').evaluateAll((all) => all.map((p) => p.textContent.slice(-2)))
  expect(ends).toEqual(['\u00a0?', '\u00a0?', '\u00a0?'])
  await page.locator('a[href="#sos"]').first().click()
  await expect.poll(() => page.locator('h1').textContent()).toBe('Que faire maintenant\u00a0?')
})
test('all pages fit a small screen in four languages', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  for (const lang of [3, 0, 1, 2]) {
    await page.selectOption('.language select', String(lang))
    await expect(page.locator('html')).toHaveAttribute('dir', lang === 1 || lang === 2 ? 'rtl' : 'ltr')
    for (const anchor of ['scan', 'trade', 'radar', 'family', 'sos', 'privacy']) {
      await page
        .locator('a[href="#' + anchor + '"]')
        .first()
        .click()
      await expect(page).toHaveURL(new RegExp('#' + anchor + '$'))
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth), lang + ' ' + anchor).toBe(320)
    }
  }
})

test('theme persists without saving the draft and switching language keeps the result', async ({ page }) => {
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-theme', 'light')
  const chrome = page.locator('meta[name="theme-color"]')
  await page.locator('.theme').click()
  await expect(html).toHaveAttribute('data-theme', 'night')
  await expect(chrome).toHaveAttribute('content', '#081d62')
  await page.reload()
  await expect(html).toHaveAttribute('data-theme', 'night')
  await page.locator('.theme').click()
  await expect(html).toHaveAttribute('data-theme', 'light')
  await page.locator('textarea').fill('Voir http://bit.ly/private et https://parcel.example/')
  await page.locator('textarea').press('Control+Enter')
  await expect(page.locator('.affected')).toHaveText(['bit.ly', 'bit.ly'])
  await expect(page.locator('.verdict h2')).toBeFocused()
  await expect(page.locator('.result')).toHaveClass(/check/)
  await page.selectOption('select', '2')
  await expect(page.locator('.verdict h2')).toHaveText('يحتاج إلى تحقق')
  await page.locator('.result button').first().click()
  await expect(page.locator('textarea')).toBeFocused()
  await page.reload()
  await expect(html).toHaveAttribute('data-theme', 'light')
  await expect(page.locator('textarea')).toHaveValue('')
  expect(await page.evaluate(() => ({ ...localStorage }))).toEqual({
    'aman.lang': '2',
    'aman.theme': 'light',
  })
  // The saved appearance is applied by its own small script, before the app has loaded.
  await page.route(/assets\/index-.*\.js$/, (route) => route.abort())
  await page.reload()
  await expect(html).toHaveAttribute('data-theme', 'light')
  await expect(chrome).toHaveAttribute('content', '#0b2a8c')
})
test('the highlight sits on the chosen option in both reading directions', async ({ page }) => {
  const offset = async (group) => {
    const pick = await page.locator(group + ' .pick').boundingBox()
    const chosen = await page.locator(group + ' [aria-pressed=true]').boundingBox()
    return Math.abs(pick.x - chosen.x) + Math.abs(pick.y - chosen.y) + Math.abs(pick.width - chosen.width)
  }
  await page.locator('.modes button').nth(2).click()
  await expect.poll(() => offset('.modes')).toBeLessThan(1)
  // The direction is applied after the first render, so start again with Arabic already saved.
  await page.selectOption('.language select', '2')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect.poll(() => offset('.modes')).toBeLessThan(1)
  await page.locator('.modes button').nth(3).click()
  await expect.poll(() => offset('.modes')).toBeLessThan(1)
  await page.setViewportSize({ width: 360, height: 760 })
  await page.locator('nav a[href="#trade"]').click()
  await page.locator('.choices button').nth(3).click()
  await expect.poll(() => offset('.choices')).toBeLessThan(1)
})
test('pasted QR image is reviewed locally and never opens the address', async ({ page, context }) => {
  const address = 'https://shop.example/private'
  const png = await QRCode.toBuffer(address)
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.evaluate(
    async (bytes) => {
      const image = new Blob([new Uint8Array(bytes)], { type: 'image/png' })
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': image })])
    },
    [...png],
  )
  const paste = () => page.keyboard.press('Control+v')
  await page.locator('.modes button').nth(3).click()
  await paste()
  await expect(page.locator('textarea')).toHaveValue(address)
  await page.locator('textarea').fill('changed')
  await paste()
  await expect(page.locator('textarea')).toHaveValue('changed')
  await expect(page).toHaveURL('http://127.0.0.1:4180/')
})

test('a delayed clipboard read cannot replace text entered in the meantime', async ({ page }) => {
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        readText: () =>
          new Promise((resolve) => {
            window.finishPaste = resolve
          }),
      },
    }),
  )
  await page.locator('.paste').click()
  await page.locator('textarea').fill('My draft')
  await page.evaluate(() => window.finishPaste('old text'))
  await expect(page.locator('textarea')).toHaveValue('My draft')
})
test('validate the draft immediately, then recover in the same editor', async ({ page }) => {
  const field = page.locator('.field textarea')
  await page.locator('.scan .primary').click()
  await expect(field).toBeFocused()
  await expect(page.getByRole('alert')).toBeVisible()
  await field.fill('x'.repeat(4001))
  await expect(page.getByRole('alert')).toContainText('4,000')
  await expect(page.locator('.scan .primary')).toBeDisabled()
  await field.fill('sift liya lcode li wslek')
  await expect(page.getByRole('alert')).toHaveCount(0)
  await page.locator('.scan .primary').click()
  await expect(page.locator('.verdict h2')).toHaveText('High risk')
  await page.locator('.sectionHead button').nth(1).click()
  await expect(field).toHaveValue('')
})
test('an invalid image does not block a second scan or trigger navigation', async ({ page }) => {
  await page.locator('.modes button').nth(3).click()
  const file = page.locator('input[type=file]')
  await file.setInputFiles({ name: 'file.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image') })
  await expect(page.getByRole('alert')).toContainText('JPG')
  await file.setInputFiles({ name: 'file.png', mimeType: 'image/png', buffer: Buffer.from('bad png') })
  await expect(page.getByRole('alert')).toContainText('QR')
  await file.setInputFiles({
    name: 'code.png',
    mimeType: 'image/png',
    buffer: await QRCode.toBuffer('https://test.example'),
  })
  await expect(page.locator('textarea')).toHaveValue('https://test.example')
  await expect(page.getByRole('alert')).toHaveCount(0)
})
test('a copied tip is reset on language change and clipboard denial has a fallback', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-write'])
  const copy = page.locator('.summary .copy')
  await page.locator('.samples button').first().click()
  await page.locator('.scan .primary').click()
  await copy.locator('button').click()
  await expect(copy.locator('button')).toHaveText('Advice copied')
  await page.selectOption('.language select', '1')
  await expect(copy.locator('button')).toHaveText('نسخ النصيحة')
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await copy.locator('button').click()
  await expect(copy.locator('textarea')).toBeVisible()
  await expect(copy.locator('textarea')).not.toHaveValue(/livraison\.example/)
})
test('the whole scanner and the first reasons fit on a small laptop', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  for (const lang of [3, 0, 1, 2]) {
    await page.selectOption('.language select', String(lang))
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('.scan .primary')).toBeInViewport({ ratio: 1 })
    await expect(page.locator('.samples')).toBeInViewport({ ratio: 1 })
    await page.locator('.samples button').first().click()
    await page.locator('.scan .primary').click()
    await expect(page.locator('.result .msg')).toBeInViewport({ ratio: 1 })
    await expect(page.locator('.result .reasons li').first()).toBeInViewport({ ratio: 1 })
    await page.locator('.sectionHead button').nth(1).click()
  }
})
test('the counter appears only when a message comes close to the limit', async ({ page }) => {
  const field = page.locator('.field textarea')
  await field.fill('A short message')
  await expect(page.locator('.limit')).toHaveCount(0)
  await field.fill('x'.repeat(3600))
  await expect(page.locator('.limit')).toHaveText('3600 / 4000')
})
