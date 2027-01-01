import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { relative, join } from 'node:path'
import { chromium } from 'playwright'
import { preview } from 'vite'

const root = 'dist/'
const files = (await readdir(root, { recursive: true, withFileTypes: true }))
  .filter((f) => f.isFile())
  .map((f) => relative(root, join(f.parentPath, f.name)))
const sitemap = await readFile(root + 'sitemap.xml', 'utf8')
const urls = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), (m) => new URL(m[1]))
assert.equal(urls.length, files.filter((f) => f.endsWith('index.html')).length)
assert.ok(!files.includes('privacy/index.html'))
const html = await readFile(root + 'index.html', 'utf8')
for (const [page, name] of [
  ['index.html', 'gulovar'],
  ['blog/staying-completely-anonymous/index.html', 'article'],
]) {
  const source = await readFile(root + page, 'utf8')
  const asset = 'social/' + name + '-1200x630.png'
  const png = await readFile(root + asset)
  assert.equal(png.toString('ascii', 1, 4), 'PNG')
  assert.equal(png.readUInt32BE(16), 1200)
  assert.equal(png.readUInt32BE(20), 630)
  const url = 'https://gulovar.com/' + asset
  assert.ok(source.includes('property="og:image" content="' + url + '"'))
  assert.ok(source.includes('name="twitter:image" content="' + url + '"'))
  assert.match(source, /property="og:image:alt" content="[^"]+"/)
  assert.match(source, /property="og:image:width" content="1200"/)
  assert.match(source, /property="og:image:height" content="630"/)
}
const walletOrigin = html.match(/connect-src (https:\/\/[^; ]+)/)?.[1]
const paymentsOrigin = html.match(/connect-src \S+ (https:\/\/\S+) https:\/\/api\.stripe\.com;/)?.[1]
const titles = new Set()
const descriptions = new Set()
for (const file of files) {
  assert.doesNotMatch(
    file,
    /(?:^|\/)(?:\.env|\.git|server|dev|node_modules|src|tests)|\.(?:map|sqlite|pem|ts|tsx)$/,
  )
  if (!/\.(?:js|html)$/.test(file)) continue
  const source = await readFile(root + file, 'utf8')
  assert.doesNotMatch(source, /api\.example\.invalid|api\.gulovar\.com\/v1(?:beta)?\/v1/)
  if (file === 'docs/index.html' || file === 'docs/sdks/index.html') {
    assert.ok(source.includes('https://api.gulovar.com/v1</code>'), file)
    assert.ok(source.includes('https://api.gulovar.com/v1beta</code>'), file)
  }
  assert.doesNotMatch(source, /\/Users\/|gulovar\.mjs|\[legal name not set\]|sk_live_|BEGIN PRIVATE KEY/)
  if (!walletOrigin || !file.endsWith('.js')) assert.doesNotMatch(source, /\/v1\/wallet\//)
  if (!file.endsWith('.html')) continue
  assert.match(source, /mailto:beta@gulovar\.com/)
  assert.doesNotMatch(source, /href="\/privacy\/?["#]|\{\{\w+\}\}/)
  assert.equal(source.match(/<script/g)?.length, 1, file)
  assert.match(source, /<script type="module" src="\/assets\/[^"]+" integrity="sha384-/)
  assert.match(source, /Content-Security-Policy/)
  assert.doesNotMatch(source, /unsafe-inline|unsafe-eval|<style[ >]| style="/)
  assert.equal(source.match(/<h1[ >]/g)?.length, 1, file)
  if (file === '404.html') assert.match(source, /noindex/)
  else {
    titles.add(source.match(/<title>(.+?)<\/title>/)[1])
    descriptions.add(source.match(/name="description" content="([^"]+)"/)[1])
    assert.ok(
      source.includes('rel="canonical" href="https://gulovar.com/' + file.slice(0, -10) + '"'),
      file,
    )
  }
  for (const [, target] of source.matchAll(/(?:src|href)="(\/[^"]*|#[^"]*)"/g)) {
    const [path, fragment] = target.split('#')
    const dest = !path ? file : path.slice(1) + (path.endsWith('/') ? 'index.html' : '')
    assert.ok(files.includes(dest), file + ' → ' + target)
    if (fragment)
      assert.ok(
        (await readFile(root + dest, 'utf8')).includes('id="' + fragment + '"'),
        file + ' → ' + target,
      )
  }
}
assert.equal(titles.size, urls.length)
assert.equal(descriptions.size, urls.length)

const server = await preview({
  configFile: false,
  publicDir: false,
  appType: 'mpa',
  build: { outDir: root },
  preview: { host: '127.0.0.1', port: 0 },
})
const base = 'http://127.0.0.1:' + server.httpServer.address().port
const browser = await chromium.launch()
try {
  const errors = []
  const p = await browser.newPage({ reducedMotion: 'reduce' })
  p.setDefaultTimeout(4500)
  p.on('pageerror', (err) => errors.push(err.message))
  p.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  await p.route('**/*', (r) => {
    if (new URL(r.request().url()).origin === base) return r.continue()
    errors.push(r.request().url())
    return r.abort()
  })
  // The policy upgrades HTTP subresources to HTTPS. Integrity checks on the
  // upgraded stylesheet need CORS even though its hostname is unchanged.
  for (const javaScriptEnabled of [false, true]) {
    const mobile = await browser.newPage({ javaScriptEnabled, viewport: { width: 402, height: 874 } })
    mobile.on('pageerror', (err) => errors.push(err.message))
    mobile.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    await mobile.route('**/*', async (route) => {
      const url = new URL(route.request().url())
      assert.equal(url.hostname, 'gulovar.com')
      const resource = root + (url.pathname === '/' ? 'index.html' : url.pathname.slice(1))
      await route.fulfill({ path: resource, headers: { 'Access-Control-Allow-Origin': '*' } })
    })
    await mobile.goto('http://gulovar.com/?test=1#home', { waitUntil: 'commit' })
    if (javaScriptEnabled) await mobile.waitForURL('https://gulovar.com/?test=1#home')
    await mobile.waitForLoadState('load')
    assert.equal(
      await mobile.locator('header .wrap').evaluate((el) => getComputedStyle(el).display),
      'flex',
    )
    // Cover the first screen with the header and hero, including with browser controls visible.
    for (const height of [874, 670]) {
      await mobile.setViewportSize({ width: 402, height })
      const benefits = await mobile.locator('.benefits').boundingBox()
      assert.ok(benefits.y >= height, 'The next section peeks into the mobile hero')
    }
    assert.deepEqual(errors, [])
    await mobile.close()
  }
  for (const url of urls) {
    const response = await p.goto(base + url.pathname)
    assert.equal(response.status(), 200)
    await p.locator('main h1').waitFor()
    assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'), url.href)
    assert.deepEqual(errors, [], url.pathname + ' ' + errors.join('\n'))
  }
  // Stall the first lazy navigation long enough to inspect the screen between pages.
  await p.goto(base)
  const docsChunk = /\/assets\/Docs-[^/]+\.js$/
  const gate = Promise.withResolvers()
  await p.route(docsChunk, async (route) => {
    await gate.promise
    await route.continue()
  })
  const pending = p.waitForRequest(docsChunk)
  await p.locator('footer').getByText('Quickstart').click()
  await pending
  try {
    await p.evaluate(
      () =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    )
    assert.ok(
      await p.locator('main .hero h1').isVisible(),
      'Current page must stay visible while loading',
    )
  } finally {
    gate.resolve()
  }
  await p.locator('.docs h1').waitFor()
  assert.equal(await p.evaluate(() => scrollY), 0)
  await p.unroute(docsChunk)

  await p.setViewportSize({ width: 390, height: 820 })
  await p.goto(base)
  const click = (name) => p.getByRole('button', { name, exact: true }).click()
  // Check both mobile navigation sheets and keyboard focus after dismissal.
  const sheet = p.locator('dialog.nav-sheet[open]')
  await click('Menu')
  await sheet.getByRole('link', { name: 'Docs', exact: true }).click()
  await p.locator('.docs h1').waitFor()
  const picker = p.locator('.page-picker')
  await picker.click()
  assert.equal(await sheet.locator('[aria-current]').innerText(), 'Quickstart')
  await p.keyboard.press('Escape')
  await sheet.waitFor({ state: 'hidden' })
  assert.ok(await picker.evaluate((el) => document.activeElement === el))
  await p.keyboard.press('Enter')
  await sheet.waitFor()
  await p.keyboard.press('End')
  await p.keyboard.press('Enter')
  await p.waitForURL('**/docs/errors/')
  await picker.click()
  assert.equal(await sheet.locator('[aria-current]').innerText(), 'Troubleshooting')
  await click('Close menu')
  await click('Menu')
  assert.equal(await sheet.locator('[aria-current]').innerText(), 'Docs')
  await sheet.getByRole('link', { name: 'Gulovar home' }).click()
  await p.locator('.hero h1').waitFor()
  if (walletOrigin) {
    // All wallet traffic is intercepted. Only synthetic credentials are used.
    const session = {
      token: 'test-session',
      expires: Date.now() + 900000,
      validUntil: Date.now() + 60000,
    }
    const info = { balance: 0, configured: true }
    const responses = {
      create: { code: 'TEST-CODE', secret: 'Example only', uri: 'Documentation example' },
      activate: session,
      'sessions/create': session,
      balance: info,
      'vouchers/redeem': { ...info, balance: 5 },
      'sessions/end': { locked: true },
      'keys/revoke': info,
      delete: { deleted: true },
    }
    const prefix = '/v1/wallet/'
    await p.route(walletOrigin + prefix + '**', (route) => {
      const req = route.request()
      const action = new URL(req.url()).pathname.slice(prefix.length)
      assert.ok(action in responses, action)
      assert.equal(req.method(), 'POST')
      if (action === 'activate' && req.postDataJSON().otp === '000000')
        return route.fulfill({
          status: 401,
          json: { error: { message: 'Invalid credentials.' } },
          headers: { 'Access-Control-Allow-Origin': base },
        })
      if (['activate', 'sessions/create'].includes(action))
        assert.deepEqual(req.postDataJSON(), { code: 'TEST-CODE', otp: '123456' })
      if (!['create', 'activate', 'sessions/create'].includes(action))
        assert.equal(req.headers().authorization, 'Bearer test-session')
      return route.fulfill({ json: responses[action], headers: { 'Access-Control-Allow-Origin': base } })
    })
    await p.locator('.hero').getByText('Get started').click()
    // The code is made, so there is no field for a password manager to fill.
    assert.equal(await p.locator('#wallet-create input').count(), 0)
    await click('Continue')
    await p.locator('svg.qr').waitFor()
    // The code from step 1 must be at hand, and a wrong one is never sent.
    const access = p.locator('#wallet-access-code')
    await access.fill('OTHER-CODE')
    await p.getByLabel('6-digit authenticator code').fill('123456')
    await click('Activate wallet')
    await p.getByText('That isn’t the access code from step 1.').waitFor()
    await access.fill('test code')
    // What a password manager sees when the form is sent.
    const login = await p
      .locator('#wallet-activate')
      .evaluate((form) => [...new FormData(form).entries()])
    assert.match(login[0][1], /^Wallet \d/)
    assert.deepEqual(login.slice(1), [
      ['access-code', 'test code'],
      ['otp', '123456'],
    ])
    await p.getByLabel('6-digit authenticator code').fill('000000')
    await click('Activate wallet')
    await p.getByText('Enter a new code from your authenticator.').waitFor()
    // Chromium logs the refused code. Nothing else may be in there.
    assert.match(errors.splice(0).join('\n'), /^Failed to load resource: .* 401 \(Unauthorized\)$/)
    await p.getByLabel('6-digit authenticator code').fill('123456')
    await click('Activate wallet')
    let digest
    let polls = 0
    if (paymentsOrigin) {
      // Stand in for Stripe.js and the payments service.
      await p.route('https://js.stripe.com/**', (route) =>
        route.fulfill({
          contentType: 'text/javascript',
          body: `window.Stripe = () => ({
            elements: () => ({
              create: () => ({
                mount() {},
                destroy() {},
                on: (name, ready) => name === 'ready' && setTimeout(ready),
              }),
              submit: async () => ({}),
              update() {},
            }),
            confirmPayment: async ({ clientSecret }) => {
              if (document.querySelector('dialog:modal')) throw Error('modal blocks the bank check')
              return { error: { message: 'No answer from Stripe.' } }
            },
          })`,
        }),
      )
      await p.route(paymentsOrigin + '/v1/payments/**', (route) => {
        const action = new URL(route.request().url()).pathname.split('/').pop()
        const body = route.request().postDataJSON()
        if (action === 'create' && body.method === 'bitcoin') {
          assert.equal(body.amount, 3700)
          polls = 0
          return route.fulfill({
            json: { id: 'coins', address: 'bcrt1qexample', amount: '0.00074000', seconds: 1800 },
            headers: { 'Access-Control-Allow-Origin': base },
          })
        }
        if (action === 'create') {
          assert.deepEqual([body.method, body.amount], ['card', 3700])
          assert.match((digest = body.voucher), /^[0-9a-f]{64}$/)
        }
        return route.fulfill({
          json: {
            config: { publishableKey: 'pk_test_example' },
            create: { id: 'payment', clientSecret: 'secret' },
            status: { state: action === 'status' && polls++ ? 'ready' : 'pending' },
          }[action],
          headers: { 'Access-Control-Allow-Origin': base },
        })
      })
    }
    await click('Add credit')
    await p.getByLabel('Cash', { exact: true }).check()
    await p.getByText('This is a preview with example details. Don’t send cash yet.').waitFor()
    if (paymentsOrigin) {
      await p.getByLabel('Card', { exact: true }).check()
      const sum = p.getByLabel('Amount in US dollars')
      await sum.fill('2501')
      await p.getByText('Enter $5 to $2,500').waitFor()
      assert.ok(await p.getByRole('button', { name: 'Enter an amount' }).isDisabled())
      await sum.fill('37')
      await click('Pay $37.00')
      await p.getByText('No answer from Stripe.').waitFor()
      // The code may be worth money now. It has to survive a locked wallet.
      const saved = (await p.locator('.ticket .code').textContent()).trim()
      await click('Back to wallet')
      await click('Lock wallet')
      await p.getByText('Save this voucher', { exact: true }).waitFor()
      assert.equal((await p.locator('.kept .code').textContent()).trim(), saved)
      await click('Unlock again')
      await p.getByLabel('Secret access code').fill('TEST-CODE')
      await p.getByLabel('6-digit authenticator code').fill('123456')
      await p.locator('dialog').getByRole('button', { name: 'Unlock wallet' }).click()
      const late = p.waitForRequest(walletOrigin + prefix + 'vouchers/redeem')
      await click('Add to this wallet')
      assert.equal((await late).postDataJSON().voucher, saved)
      await p.getByText('Credit added.', { exact: true }).waitFor()
      assert.equal(await p.locator('.kept').count(), 0)
      // The stub's balance does not change, so start from zero again.
      await click('Refresh balance')
      await p.getByText('$0.00', { exact: true }).waitFor()
      polls = 0
      await click('Add credit')
      assert.equal(await p.locator('input[name=method]:checked').count(), 0)
      await p.getByLabel('Card', { exact: true }).check()
      await sum.fill('37')
      const redeemed = p.waitForRequest(walletOrigin + prefix + 'vouchers/redeem')
      await click('Pay $37.00')
      await p.getByText('No answer from Stripe.').waitFor()
      // Stripe still has no answer, but the payment arrived after all.
      await click('Pay $37.00')
      const code = (await redeemed).postDataJSON().voucher
      assert.match(code, /^([A-Z2-9]{4}-){5}[A-Z2-9]{4}$/)
      // The wallet service derives the same digest from the code.
      const { createHash } = await import('node:crypto')
      const plain = 'gulovar.voucher.v1\0' + code.replaceAll('-', '')
      assert.equal(createHash('sha256').update(plain).digest('hex'), digest)
      // The wallet's reply decides what was added, not what was typed.
      await p.getByText('$5.00 added', { exact: true }).waitFor()
      assert.equal(await p.locator('dialog:modal').count(), 1)
      // A paid wallet has to show what comes next.
      await click('Start with Gulovar')
      await p.locator('dialog').getByText('gulovar auth login', { exact: true }).waitFor()
      await click('Back to wallet')
      await click('Add credit')
    }
    if (paymentsOrigin) {
      await p.getByLabel('Bitcoin', { exact: true }).check()
      await p.getByLabel('Amount in US dollars').fill('37')
      await click('I saved it, continue')
      await p.locator('a[href="bitcoin:bcrt1qexample?amount=0.00074000"]').waitFor()
      // An open payment survives a look at another method.
      await p.getByLabel('Cash', { exact: true }).check()
      const redeemed = p.waitForRequest(walletOrigin + prefix + 'vouchers/redeem')
      await p.getByLabel('Bitcoin', { exact: true }).check()
      await redeemed
      await click('Done')
      await click('Add credit')
    }
    await p.getByLabel('Voucher', { exact: true }).check()
    await p.getByLabel('Voucher code').fill('example')
    await click('Redeem voucher')
    await click('Done')
    await p.getByText('$5.00', { exact: true }).waitFor()
    await click('Start with Gulovar')
    await p.getByLabel('Editor or app').check()
    await p.locator('dialog').getByText('gulovar api-key', { exact: true }).waitFor()
    await click('Back to wallet')
    await click('Lock wallet')
    await click('Unlock wallet')
    await p.getByLabel('Secret access code').fill('TEST-CODE')
    await p.getByLabel('6-digit authenticator code').fill('123456')
    await p.locator('dialog').getByRole('button', { name: 'Unlock wallet' }).click()
  } else {
    await p.locator('.hero').getByText('Get started').click()
    await p.getByRole('link', { name: 'Request beta access' }).waitFor()
    assert.equal(await p.locator('dialog input').count(), 0)
    await click('Explore a sample wallet')
    await click('Continue')
    await p.locator('svg.qr').waitFor()
    assert.equal(await p.locator('dialog input').count(), 0)
    await click('Open sample wallet')
    await p.getByText('Sample wallet', { exact: true }).waitFor()
    await click('Lock wallet')
    await click('Unlock wallet')
    await click('Explore a sample wallet')
  }
  await click('Wallet settings')
  await click('End all API keys')
  await click('Yes, revoke')
  await click('Wallet settings')
  await click('Delete wallet')
  await click('Yes, delete')
  await p.getByText('Wallet deleted', { exact: true }).waitFor()
  assert.deepEqual(errors, [])
  for (const width of [1440, 390, 320]) {
    await p.setViewportSize({ width, height: 820 })
    await p.goto(base)
    await p.getByRole('link', { name: 'Explore models' }).click()
    await p.getByLabel('Search models').fill('qwen3')
    await p.locator('.model-card h2 a').first().click()
    await p.locator('.model-title').waitFor()
    await p.getByRole('button', { name: 'OpenAI SDK', exact: true }).click()
    await p.getByText('OpenAI SDK setup guide').click()
    await p.locator('.docs h1').waitFor()
    assert.equal(
      await p.locator('link[rel=canonical]').getAttribute('href'),
      'https://gulovar.com/docs/sdks/',
    )
    await p.reload()
    await p.locator('.docs h1').waitFor()
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
    assert.deepEqual(errors, [])
  }
  console.log(
    'Checked ' +
      urls.length +
      ' static pages, internal links, CSP, metadata, wallet controls, model search and guide navigation.',
  )
} finally {
  await browser.close()
  await server.close()
}
