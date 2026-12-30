import { ArrowUp } from 'lucide-react'
import { Link } from './Link'
import { Brand } from './ui'

const columns: [string, string[][]][] = [
  [
    'Product',
    [
      ['Models', '/models'],
      ['Pricing', '/docs/selection#estimate-token-costs'],
      ['Confidential computing', '/#confidential-computing'],
      ['FAQ', '/#faq'],
    ],
  ],
  [
    'Documentation',
    [
      ['Quickstart', '/docs'],
      ['Choosing a model', '/docs/selection'],
      ['Command line', '/docs/cli'],
      ['OpenAI SDKs', '/docs/sdks'],
      ['Troubleshooting', '/docs/errors'],
    ],
  ],
  [
    'Company',
    [
      ['About', '/about'],
      ['Blog', '/blog'],
      ['Privacy principles', '/docs/principles'],
    ],
  ],
  [
    'Website',
    [
      ['Privacy and security', '/privacy'],
      ['Licenses', '/third-party.txt'],
    ],
  ],
]

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-brand">
            <Brand />
            <p>A private API for open-weight models, in development.</p>
          </div>
          <nav aria-label="Footer">
            {columns.map(([title, links]) => (
              <div key={title}>
                <h2>{title}</h2>
                <ul>
                  {links.map(([label, to]) => (
                    <li key={to}>
                      {to.endsWith('.txt') ? <a href={to}>{label}</a> : <Link to={to}>{label}</Link>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="footer-base">
          <address>© Gulovar · Hosted on GitHub Pages</address>
          <a href="#home" aria-label="Back to top">
            <ArrowUp />
          </a>
        </div>
      </div>
    </footer>
  )
}
