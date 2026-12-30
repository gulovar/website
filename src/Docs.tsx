import { useEffect, useRef, useState } from 'react'
import { Link, routePath } from './Link'
import { useLocation, useNavigate } from 'react-router'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import { ArrowRight, ArrowLeft, Search, Link2 } from 'lucide-react'
import { useSelected } from './Catalogue'
import { CopyButton, Modal } from './ui'
import { Code } from './manual/Code'
import { pages, byPath, expand } from './manual'
import './manual/manual.css'

const documents = pages.flatMap((p) => [
  { path: p.path, title: p.title, group: p.group, text: p.lead },
  ...p.parts.map((s) => ({ path: p.path + '#' + s.id, title: s.label, group: p.title, text: s.body })),
])
const plain = (text: string) =>
  text
    .replace(/```[\s\S]*?```|!\[.*?\]\(.*?\)|^[|\s-]+$/gm, ' ')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .replace(/[`>|]|\{\{\w+\}\}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
// The part of the text around the first match.
function excerpt(source: string, word: string) {
  const text = plain(source)
  const at = Math.max(0, text.toLowerCase().indexOf(word))
  const from = at < 50 ? 0 : text.indexOf(' ', at - 40) + 1
  return (from ? '…' : '') + text.slice(from, from + 110) + (text.length > from + 110 ? '…' : '')
}
function Finder({ close, state }: { close: () => void; state: { model: string } }) {
  const [query, update] = useState('')
  const [active, setActive] = useState(0)
  const results = useRef<HTMLDivElement>(null)
  const words = query.toLowerCase().trim().split(/\s+/)
  const items = documents
    .filter((d) =>
      words.every((w) => (d.group + ' ' + d.title + ' ' + d.text).toLowerCase().includes(w)),
    )
    .sort(
      (a, b) =>
        Number(b.title.toLowerCase().includes(words[0])) -
        Number(a.title.toLowerCase().includes(words[0])),
    )
    .slice(0, 12)
  useEffect(() => {
    results.current?.children[active]?.scrollIntoView({ block: 'nearest' })
  }, [active, query])
  return (
    <Modal close={close}>
      <div className="finder">
        <h2 id="modal-heading">Search documentation</h2>
        <input
          data-initial-focus
          aria-label="Search documentation"
          placeholder="Search the guides"
          autoComplete="off"
          value={query}
          onChange={(e) => {
            update(e.target.value)
            setActive(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              setActive((i) =>
                Math.max(0, Math.min(items.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))),
              )
            }
            if (e.key === 'Enter') (results.current?.children[active] as HTMLAnchorElement)?.click()
          }}
        />
        <div ref={results} className="matches">
          {items.map((item, i) => (
            <Link
              key={item.path}
              state={state}
              to={item.path}
              onClick={close}
              className={active === i ? 'current' : ''}
            >
              {item.title}
              {item.group && <small>{item.group}</small>}
              <span>{excerpt(item.text, words[0])}</span>
            </Link>
          ))}
        </div>
        {!items.length && <p>No results. Try “model”, “API key”, or “memory”.</p>}
        <p className="fine">Search runs in this tab. No queries are sent.</p>
      </div>
    </Modal>
  )
}

export function Text({ content, state }: { content: string; state?: { model: string } }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      components={{
        a: ({ href = '', children }) =>
          href === '/third-party.txt' ? (
            <a href={href}>{children}</a>
          ) : href.startsWith('#') || href.startsWith('/') ? (
            <Link state={state} to={href}>
              {children}
            </Link>
          ) : (
            <a href={href} rel="noreferrer" target={/^https?:/.test(href) ? '_blank' : undefined}>
              {children}
            </a>
          ),
        img: ({ src, alt }) => <img loading="lazy" className="guide-shot" src={src} alt={alt} />,
        table: ({ children }) => (
          <div className="table" tabIndex={0} role="region" aria-label="Table">
            <table>{children}</table>
          </div>
        ),
        pre: ({ children }) => <>{children}</>,
        code: ({ children, className, node }) =>
          className?.startsWith('language-') ? (
            <Code
              language={className.slice(9)}
              filename={(node?.data as { meta?: string } | undefined)?.meta}
              source={String(children).trimEnd()}
            />
          ) : (
            <code>{children}</code>
          ),
      }}
    >
      {content}
    </Markdown>
  )
}

export function Docs() {
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  const [search, show] = useState(false)
  const page = byPath(pathname)
  const model = useSelected()
  const state = { model: model.id }
  const menu = useRef<HTMLDivElement>(null)
  const [active, mark] = useState('')
  useEffect(() => {
    const headings = Array.from(document.querySelectorAll<HTMLElement>('.docs article h2[id]'))
    const update = () => {
      const last = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      const section = last
        ? headings.at(-1)
        : headings
            .filter((h) => h.getBoundingClientRect().top <= Math.min(190, window.innerHeight * 0.23))
            .at(-1)
      mark(section?.id ?? '')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [page])
  useEffect(() => {
    const root = menu.current
    const item = root?.querySelector<HTMLAnchorElement>('[aria-current]')
    if (root && item && item.offsetHeight) {
      const y = item.getBoundingClientRect().top - root.getBoundingClientRect().top
      if (y < 15 || y > root.clientHeight - 55) root.scrollTop += y - root.clientHeight / 2
    }
  }, [page, hash])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        show(true)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  if (!page)
    return (
      <div className="wrap block">
        <h2>Guide not found</h2>
        <Link className="textlink" to="/docs">
          Return to documentation
        </Link>
      </div>
    )
  const index = pages.indexOf(page)
  const replace = (s: string) => expand(s, model.id)
  return (
    <div className={'docs wrap ' + page.name}>
      <aside className="docs-menu" aria-label="Documentation">
        <div ref={menu}>
          <button aria-label="Search docs" className="doc-search" onClick={() => show(true)}>
            <Search size={16} />
            Search docs <kbd>Ctrl / ⌘ K</kbd>
          </button>
          {pages.map(({ path, title, group }, i) => (
            <div key={path}>
              {group && group !== pages[i - 1]?.group && <h2>{group}</h2>}
              <Link to={path} state={state} aria-current={index === i ? 'page' : undefined}>
                {title}
              </Link>
            </div>
          ))}
          <select
            aria-label="Documentation page"
            value={page.path}
            onChange={(e) => navigate(routePath(e.target.value), { state })}
          >
            {[...new Set(pages.map((p) => p.group))].map((group) => {
              const options = pages
                .filter((p) => p.group === group)
                .map((p) => (
                  <option key={p.path} value={p.path}>
                    {p.title}
                  </option>
                ))
              return group ? (
                <optgroup key={group} label={group}>
                  {options}
                </optgroup>
              ) : (
                options
              )
            })}
          </select>
        </div>
      </aside>
      <article>
        <div className="summary">
          <h1>
            {page.title}
            {page.name === 'quickstart' && (
              <img src="/mascot/quickstart.webp" width="384" height="176" alt="" />
            )}
          </h1>
          <Text state={state} content={replace(page.lead)} />
        </div>
        {page.parts.map((part) => (
          <section key={part.id} className={part.label === 'Next steps' ? 'next-steps' : undefined}>
            <h2 id={part.id}>
              <Link to={'#' + part.id} state={state}>
                {part.label}
                <Link2 size={16} aria-hidden="true" />
              </Link>
            </h2>
            <Text state={state} content={replace(part.body)} />
          </section>
        ))}
        <div className="paging">
          {index > 0 && (
            <Link to={pages[index - 1].path} state={state}>
              <ArrowLeft size={17} />
              {pages[index - 1].title}
            </Link>
          )}
          {index < pages.length - 1 && (
            <Link className="next" to={pages[index + 1].path} state={state}>
              {pages[index + 1].title}
              <ArrowRight size={17} />
            </Link>
          )}
        </div>
      </article>
      <aside className="outline" aria-label="On this page">
        <div>
          <h2>On this page</h2>
          {page.parts.map((part) => (
            <Link
              key={part.id}
              to={'#' + part.id}
              state={state}
              aria-current={active === part.id ? 'location' : undefined}
            >
              {part.label}
            </Link>
          ))}
          <CopyButton label="Copy as Markdown" value={replace(page.raw)} />
        </div>
      </aside>
      {search && <Finder state={state} close={() => show(false)} />}
    </div>
  )
}
