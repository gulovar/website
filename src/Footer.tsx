import { ArrowUp, Mail } from 'lucide-react'
import { Link } from './Link'
import { legalPages } from './legal/pages'
import { betaSignup, Brand } from './ui'

const legal = (...names: string[]) =>
  legalPages.filter((p) => names.includes(p.name)).map((p) => [p.label, p.path])
const columns: [string, string[][]][] = [
  [
    'Product',
    [
      ['Models', '/models'],
      ['Pricing', '/docs/billing'],
      ['Confidential computing', '/#confidential-computing'],
      ['FAQ', '/#faq'],
      ['Status', 'https://status.gulovar.com/'],
    ],
  ],
  [
    'Documentation',
    [
      ['Quickstart', '/docs'],
      ['Wallet setup', '/docs/wallet'],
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
      ...legal('company', 'security', 'licenses'),
      ['Privacy principles', '/docs/principles'],
    ],
  ],
  ['Legal', legal('terms', 'privacy', 'acceptable-use', 'refunds', 'cookies')],
]

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-brand">
            <Brand />
            <p>Private access to open-weight models. Zero data retention. No email. No tracking.</p>
            <p>
              <a href={betaSignup}>
                Join the closed beta <Mail size={15} aria-hidden="true" />
              </a>
            </p>
          </div>
          <nav aria-label="Footer">
            {columns.map(([title, links]) => (
              <div key={title}>
                <h2>{title}</h2>
                <ul>
                  {links.map(([label, to]) => (
                    <li key={to}>
                      <Link to={to}>{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="footer-base">
          <address>
            <span>© {new Date().getFullYear()} Gulovar</span>
            <a href="mailto:beta@gulovar.com">beta@gulovar.com</a>
          </address>
          <a href="#home" aria-label="Back to top">
            <ArrowUp />
          </a>
        </div>
      </div>
    </footer>
  )
}
