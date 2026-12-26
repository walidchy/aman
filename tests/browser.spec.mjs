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
  await expect(page.locator('.verdict h2')).toHaveText('Risque élevé')
  await expect(page.locator('.hosts code')).toHaveText('private.example')
  await page.locator('.copy button').click()
  await expect(page.locator('.copy button')).toHaveText('Conseil copié')
  expect(await page.evaluate(() => navigator.clipboard.readText())).not.toContain('private')
  expect(requests).toEqual([])
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['aman.lang'])
  await page.reload()
  await expect(page.locator('.field textarea')).toHaveValue('')
})
test('link validation, editing and reset', async ({ page }) => {
  await page.locator('.modes button').nth(1).click()
  expect(await page.locator('.modes').evaluate((m) => getComputedStyle(m).getPropertyValue('--at'))).toBe('1')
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
  await expect(page.locator('.verdict h2')).toHaveText('Risque élevé')
  expect(requests.every((url) => url.startsWith('http://127.0.0.1:4180/'))).toBeTruthy()
  expect(requests.some((url) => url.endsWith('/ara.traineddata.gz'))).toBeTruthy()
})
test('trade, rescue, guide dialog and a complete quiz', async ({ page }) => {
  await page.locator('nav a[href="#trade"]').click()
  await page.locator('.choices button').nth(1).click()
  await page.locator('.pair button').nth(1).click()
  await expect(page.locator('.warn')).toBeVisible()
  await page.locator('.actions a').click()
  await page.locator('.step input').first().check()
  await expect(page.locator('.step input').first()).toBeChecked()
  await page.locator('nav a[href="#radar"]').click()
  await page.locator('.guide').first().click()
  await expect(page.locator('dialog a')).toHaveAttribute('href', /^https:\/\/www.dgssi.gov.ma/)
  await page.keyboard.press('Escape')
  await page.locator('nav a[href="#family"]').click()
  for (const correct of [1, 0, 1]) {
    await page.locator('.option').nth(correct).click()
    await page.locator('.primary').click()
  }
  await expect(page.locator('.panel h2')).toContainText('3 / 3')
})
test('French marks stay with their word and a sample keeps plain spaces', async ({ page }) => {
  await page.locator('.samples button').nth(1).click()
  expect(await page.locator('.field textarea').inputValue()).toMatch(/^Urgent ! /)
  await page.locator('nav a[href="#trade"]').click()
  const ends = await page.locator('.question p').evaluateAll((all) => all.map((p) => p.textContent.slice(-2)))
  expect(ends).toEqual(['\u00a0?', '\u00a0?', '\u00a0?'])
  await page.locator('a[href="#sos"]').first().click()
  await expect.poll(() => page.locator('h1').textContent()).toBe('Que faire maintenant\u00a0?')
})
test('all pages fit a small screen in three languages', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  for (const lang of [0, 1, 2]) {
    await page.selectOption('.language select', String(lang))
    await expect(page.locator('html')).toHaveAttribute('dir', lang ? 'rtl' : 'ltr')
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
  await expect(html).toHaveAttribute('data-theme', 'night')
  await page.locator('.theme').click()
  await expect(html).toHaveAttribute('data-theme', 'light')
  await page.locator('textarea').fill('Voir http://bit.ly/private et https://parcel.example/')
  await page.locator('textarea').press('Control+Enter')
  await expect(page.locator('.affected')).toHaveText(['bit.ly', 'bit.ly'])
  await expect(page.locator('.verdict h2')).toBeFocused()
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
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#ffffff')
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
