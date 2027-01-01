import { build } from 'vite'
import { appendFile, copyFile, mkdir, writeFile, readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { dirname } from 'node:path'

const shared = {
  define: Object.fromEntries(
    ['VITE_WALLET_ORIGIN', 'VITE_PAYMENTS_ORIGIN'].map((name) => [
      'import.meta.env.' + name,
      JSON.stringify(process.env[name] || ''),
    ]),
  ),
  configFile: false,
  mode: 'pages',
  envDir: false,
}
const outDir = 'dist'
const { output } = await build({
  ...shared,
  build: {
    outDir,
    copyPublicDir: false,
    cssCodeSplit: false,
    license: { fileName: 'third-party.txt' },
    rolldownOptions: { input: 'pages/client.tsx' },
  },
})
// Font assets referenced from CSS aren't included in Vite's JavaScript notices.
for (const font of ['inter', 'plus-jakarta-sans', 'geist-mono']) {
  const license = await readFile('node_modules/@fontsource-variable/' + font + '/LICENSE', 'utf8')
  await appendFile(outDir + '/third-party.txt', '\n## ' + font + '\n\n' + license + '\n')
}
await build({
  ...shared,
  build: { ssr: 'pages/render.tsx', outDir: 'node_modules/.gulovar-ssr', copyPublicDir: false },
})
const { routes, canonical, origin, render } = await import('../node_modules/.gulovar-ssr/render.js')
async function asset(file) {
  const url = '/' + file.fileName
  const hash = createHash('sha384')
    .update(await readFile(outDir + url))
    .digest('base64')
  return { url, integrity: 'sha384-' + hash }
}
const script = await asset(output.find((f) => f.isEntry))
const style = await asset(output.find((f) => f.fileName.endsWith('.css')))
const write = async (name, data) => {
  const path = outDir + '/' + name
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, data)
}
// Only copy assets referenced by the site.
for (const name of [
  'gulovar.svg',
  'gulovar-icon.svg',
  'sentinel.svg',
  'sentinel.webp',
  'credit.webp',
  'social/gulovar-1200x630.png',
  'mascot/mail.webp',
  'mascot/detective.webp',
  'guides/wallet-code.png',
  'guides/wallet-pair.png',
  'guides/wallet-unlock.png',
  'mascot/reader.webp',
  'mascot/quickstart.webp',
  'mascot/scout.webp',
  'guides/page-models.png',
  'stories/trail.webp',
]) {
  const dest = outDir + '/' + name
  await mkdir(dirname(dest), { recursive: true })
  await copyFile('public/' + name, dest)
}
// The README and the article preview use the same artwork.
await write('social/article-1200x630.png', await readFile('.github/assets/article-1200x630.png'))
for (const { path } of routes) {
  if (!/^\/[A-Za-z0-9._/-]*$/.test(path) || path.includes('..')) throw Error(path)
  const dir = path === '/' ? '' : path.slice(1) + '/'
  await write(dir + 'index.html', await render('/' + dir, script, style))
}
await write('404.html', await render('/404', script, style))
await write('.nojekyll', '')
await write('CNAME', new URL(origin).hostname + '\n')
await write('robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n')
await write(
  'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    routes.map(({ path }) => '<url><loc>' + canonical(path) + '</loc></url>').join('\n') +
    '\n</urlset>\n',
)
await write(
  '.well-known/security.txt',
  [
    'Contact: https://github.com/gulovar/website/security/advisories/new',
    'Expires: ' + new Date(Date.now() + 360 * 86400000).toISOString(),
    'Canonical: ' + origin + '/.well-known/security.txt',
    'Preferred-Languages: en, nl',
    '',
  ].join('\n'),
)
