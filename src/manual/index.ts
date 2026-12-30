import { alias } from './alias.js'

const files = import.meta.glob('./*.md', { eager: true, query: '?raw', import: 'default' }) as Record<
  string,
  string
>
const sections = [
  ['Get started', 'quickstart', 'wallet', 'selection', 'billing'],
  ['Connect your tools', 'cli', 'opencode', 'codex', 'coding', 'sdks'],
  ['Privacy', 'principles', 'retention', 'confidential-computing'],
  ['Reference', 'errors'],
]
const apiOrigin = 'https://api.gulovar.com'
export const apiBase = apiOrigin + '/v1'
export function expand(s: string, model: string) {
  return s.replaceAll('{{model}}', model).replaceAll('{{alias}}', alias(model))
}
export const slug = (label: string) =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
export function parse(source: string) {
  const raw = source.trim()
  const [intro, ...rest] = raw.split(/^## /m)
  const [title, ...lead] = intro.slice(2).split('\n')
  const parts = rest.map((part) => {
    const [label, ...body] = part.split('\n')
    return { label, id: slug(label.replace(/^Step \d+: /, '')), body: body.join('\n').trim() }
  })
  return { title, raw, lead: lead.join('\n').trim(), parts }
}
export const pages = sections.flatMap(([group, ...names]) =>
  names.map((name) => {
    const path = name === 'quickstart' ? '/docs' : '/docs/' + name
    const source = files['./' + name + '.md']
      .replaceAll('{{base}}', apiBase)
      .replaceAll('{{beta}}', apiOrigin + '/v1beta')
    return { group, path, name, ...parse(source) }
  }),
)
export const byPath = (path: string) =>
  pages.find((page) => page.path === path.replace(/\/$/, '').replace(/^\/docs\/quickstart$/, '/docs'))
