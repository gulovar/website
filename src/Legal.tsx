import { Link, routePath } from './Link'
import { useLocation, useNavigate } from 'react-router'
import { Text } from './Docs'
import { legalByPath, legalPages } from './legal/pages'
import { walletOrigin } from './wallet'
import { parse } from './manual'

const files = import.meta.glob('./legal/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>
const pages = Object.fromEntries(
  legalPages.map(({ name }) => [name, parse(files[`./legal/${name}.md`])]),
)

export function Legal() {
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  const { name, path } = legalByPath(pathname)!
  const page = pages[name]
  return (
    <div className="docs wrap">
      <aside className="docs-menu" aria-label="Company and legal">
        <div>
          <div>
            <h2>Company and legal</h2>
            {legalPages.map((p) => (
              <Link key={p.path} to={p.path} aria-current={p.path === path ? 'page' : undefined}>
                {p.label}
              </Link>
            ))}
          </div>
          <select
            aria-label="Legal page"
            value={path}
            onChange={(e) => navigate(routePath(e.target.value))}
          >
            {legalPages.map((p) => (
              <option key={p.path} value={p.path}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </aside>
      <article>
        <h1>
          {page.title}
          {name === 'security' && <img src="/mascot/detective.webp" width="420" height="182" alt="" />}
          {name === 'company' && <img src="/mascot/mail.webp" width="360" height="192" alt="" />}
        </h1>
        {['terms', 'privacy', 'refunds', 'acceptable-use'].includes(name) && (
          <p className="note">
            Closed beta draft.{' '}
            {!walletOrigin && 'The public website offers a sample wallet and does not accept payments.'}
          </p>
        )}
        <Text content={page.lead} />
        {page.parts.map((part) => (
          <section key={part.id}>
            <h2 id={part.id}>{part.label}</h2>
            <Text content={part.body} />
          </section>
        ))}
      </article>
      <aside className="outline" aria-label="On this page">
        <div>
          <h2>On this page</h2>
          {page.parts.map((part) => (
            <Link
              key={part.id}
              to={'#' + part.id}
              aria-current={hash === '#' + part.id ? 'location' : undefined}
            >
              {part.label}
            </Link>
          ))}
        </div>
      </aside>
    </div>
  )
}
